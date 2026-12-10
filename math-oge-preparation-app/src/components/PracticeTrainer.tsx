"use client";

import { useCallback, useEffect, useState } from "react";
import { TaskCard } from "@/components/TaskCard";
import { SolutionPanel as ResultPanel } from "@/components/SolutionPanel";
import { getLearnerId } from "@/lib/learner";
import { TOPICS } from "@/lib/tasks/core";
import type { CheckResultDTO, PublicTaskDTO } from "@/lib/types";

const SPECS = Array.from({ length: 25 }, (_, i) => i + 1);

interface Props {
  initialTopicId?: string;
  initialSpec?: number;
  initialOnlyMistakes?: boolean;
}

export default function PracticeTrainer({ initialTopicId, initialSpec, initialOnlyMistakes }: Props) {
  const [learnerId, setLearnerId] = useState("");
  const [topicId, setTopicId] = useState(initialTopicId ?? "");
  const [spec, setSpec] = useState<number | "">(initialSpec ?? "");
  const [onlyMistakes, setOnlyMistakes] = useState(Boolean(initialOnlyMistakes));

  const [task, setTask] = useState<PublicTaskDTO | null>(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<CheckResultDTO | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [fixQueue, setFixQueue] = useState<PublicTaskDTO[]>([]);
  const [fixIndex, setFixIndex] = useState(0);
  const [fixAnswer, setFixAnswer] = useState("");
  const [fixResult, setFixResult] = useState<CheckResultDTO | null>(null);
  const [fixDone, setFixDone] = useState(false);
  const [fixStats, setFixStats] = useState({ correct: 0, total: 0 });

  const [session, setSession] = useState({ solved: 0, correct: 0, streak: 0, bestStreak: 0 });

  useEffect(() => {
    setLearnerId(getLearnerId());
  }, []);

  const loadNext = useCallback(async () => {
    setBusy(true);
    setError("");
    setResult(null);
    setAnswer("");
    setFixQueue([]);
    setFixIndex(0);
    setFixAnswer("");
    setFixResult(null);
    setFixDone(false);
    setFixStats({ correct: 0, total: 0 });
    try {
      const res = await fetch("/api/practice/next", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learnerId: learnerId || getLearnerId(),
          topicId: topicId || undefined,
          spec: spec === "" ? undefined : spec,
          mode: onlyMistakes ? "fix" : "practice",
        }),
      });
      const data = (await res.json()) as { task?: PublicTaskDTO; error?: string };
      if (!res.ok || !data.task) throw new Error(data.error ?? "Не удалось получить задание");
      setTask(data.task);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка сети");
    } finally {
      setBusy(false);
    }
  }, [learnerId, topicId, spec, onlyMistakes]);

  useEffect(() => {
    void loadNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId, spec, onlyMistakes]);

  const check = useCallback(
    async (payloadAnswer: string, isFollowUp = false) => {
      const target = isFollowUp ? fixQueue[fixIndex] : task;
      if (!target) return;
      const value = payloadAnswer.trim();
      if (!isFollowUp && value === "") return;
      setBusy(true);
      try {
        const res = await fetch("/api/practice/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            learnerId: learnerId || getLearnerId(),
            templateId: target.templateId,
            seed: target.seed,
            answer: value,
            isFollowUp,
          }),
        });
        const data = (await res.json()) as CheckResultDTO & { error?: string };
        if (!res.ok) throw new Error(data.error ?? "Не удалось проверить ответ");
        if (isFollowUp) {
          setFixResult(data);
          setFixStats((prev) => ({ correct: prev.correct + (data.isCorrect ? 1 : 0), total: prev.total + 1 }));
        } else {
          setResult(data);
          if (!data.isCorrect && data.similar?.length) {
            setFixQueue(data.similar);
            setFixIndex(0);
            setFixAnswer("");
            setFixResult(null);
            setFixDone(false);
          } else {
            setFixQueue([]);
          }
        }
        setSession((prev) => {
          const streak = data.isCorrect ? prev.streak + 1 : 0;
          return {
            solved: prev.solved + 1,
            correct: prev.correct + (data.isCorrect ? 1 : 0),
            streak,
            bestStreak: Math.max(prev.bestStreak, streak),
          };
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Ошибка сети");
      } finally {
        setBusy(false);
      }
    },
    [fixQueue, fixIndex, task, learnerId],
  );

  const accuracy = session.solved ? Math.round((session.correct / session.solved) * 100) : 0;
  const currentFix = fixQueue[fixIndex];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Тема</span>
            <select
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Все темы банка</option>
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.specRange} · {t.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Номер задания
            </span>
            <select
              value={spec}
              onChange={(e) => setSpec(e.target.value === "" ? "" : Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Любой</option>
              {SPECS.map((s) => (
                <option key={s} value={s}>
                  Задание {s}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-col justify-end">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800">
              <input
                type="checkbox"
                checked={onlyMistakes}
                onChange={(e) => setOnlyMistakes(e.target.checked)}
                className="accent-slate-900"
              />
              Только мои ошибки (закрепление)
            </label>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-700">
          <span className="rounded-full bg-slate-100 px-3 py-1">Решено: {session.solved}</span>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">Верно: {session.correct}</span>
          <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-800">Точность: {accuracy}%</span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">Серия: {session.streak}</span>
          <span className="ml-auto text-xs text-slate-400">Всего в банке задач: {SPECS.length} номеров КИМ</span>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">{error}</div>
      ) : null}

      {task ? (
        <div onKeyDown={(e) => { if (e.key === "Enter" && !busy && !result) void check(answer); }}>
          <TaskCard task={task} value={answer} onChange={setAnswer} disabled={Boolean(result) || busy} />
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Загружаем задание из банка…
        </div>
      )}

      {task && !result ? (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy || answer.trim() === ""}
            onClick={() => void check(answer)}
            className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white shadow transition hover:bg-slate-700 disabled:opacity-40"
          >
            Проверить ответ
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void check(" ")}
            className="rounded-xl bg-white px-5 py-3 font-semibold text-slate-800 ring-1 ring-slate-300 transition hover:bg-slate-50 disabled:opacity-40"
          >
            Не знаю — показать разбор
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void loadNext()}
            className="rounded-xl bg-white px-5 py-3 font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:opacity-40"
          >
            Другое задание
          </button>
        </div>
      ) : null}

      {result ? <ResultPanel result={result} defaultOpen={!result.isCorrect} /> : null}

      {result && !result.isCorrect && fixQueue.length > 0 && !fixDone ? (
        <div className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-indigo-950">Закрепление материала</h3>
              <p className="text-sm text-indigo-900">
                Похожие задания на ту же тему: {fixIndex + 1} из {fixQueue.length}. Правильных: {fixStats.correct}.
              </p>
            </div>
            <span className="rounded-full bg-indigo-600 px-3 py-1 text-sm font-semibold text-white">
              Тема: {result.topicTitle}
            </span>
          </div>

          {currentFix ? (
            <div className="mt-4 space-y-4" onKeyDown={(e) => { if (e.key === "Enter" && !busy && !fixResult) void check(fixAnswer, true); }}>
              <TaskCard task={currentFix} value={fixAnswer} onChange={setFixAnswer} disabled={Boolean(fixResult) || busy} highlight="border-indigo-300" />
              {!fixResult ? (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busy || fixAnswer.trim() === ""}
                    onClick={() => void check(fixAnswer, true)}
                    className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow transition hover:bg-indigo-500 disabled:opacity-40"
                  >
                    Проверить ({fixIndex + 1}/{fixQueue.length})
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void check(" ", true)}
                    className="rounded-xl bg-white px-5 py-3 font-semibold text-indigo-800 ring-1 ring-indigo-300 transition hover:bg-indigo-50 disabled:opacity-40"
                  >
                    Показать разбор
                  </button>
                </div>
              ) : null}
              {fixResult ? <ResultPanel result={fixResult} defaultOpen={!fixResult.isCorrect} /> : null}
              {fixResult ? (
                <button
                  type="button"
                  onClick={() => {
                    if (fixIndex + 1 < fixQueue.length) {
                      setFixIndex((i) => i + 1);
                      setFixAnswer("");
                      setFixResult(null);
                    } else {
                      setFixDone(true);
                    }
                  }}
                  className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-700"
                >
                  {fixIndex + 1 < fixQueue.length ? "Следующее задание на закрепление" : "Завершить закрепление"}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {fixDone ? (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
          <h3 className="text-lg font-bold text-emerald-900">Закрепление завершено</h3>
          <p className="mt-1 text-emerald-900">
            Похожих заданий решено: {fixStats.total}, верно: {fixStats.correct}. Ошибка зафиксирована — тренажёр будет
            чаще предлагать эту тему, пока точность не вырастет.
          </p>
          <button
            type="button"
            onClick={() => void loadNext()}
            className="mt-4 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-600"
          >
            Продолжить тренировку
          </button>
        </div>
      ) : null}

      {result && result.isCorrect ? (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void loadNext()}
            className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white shadow transition hover:bg-slate-700"
          >
            Следующее задание
          </button>
          <a
            href="/exam"
            className="rounded-xl bg-white px-5 py-3 font-semibold text-slate-800 ring-1 ring-slate-300 transition hover:bg-slate-50"
          >
            Собрать вариант ОГЭ
          </a>
        </div>
      ) : null}
    </div>
  );
}
