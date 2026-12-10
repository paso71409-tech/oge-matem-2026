"use client";

import { useCallback, useEffect, useState } from "react";
import { Figure, TaskHeader } from "@/components/TaskCard";
import { SolutionSteps } from "@/components/TaskCard";
import { getLearnerId } from "@/lib/learner";
import type { PublicTaskDTO, StepDTO } from "@/lib/types";

const TOTAL_SECONDS = 3 * 3600 + 55 * 60; // ОГЭ по математике длится 3 ч 55 мин

interface ReviewItem {
  templateId: string;
  spec: number;
  title: string;
  topicId: string;
  prompt: string;
  note?: string;
  figure?: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  points: number;
  maxPoints: number;
  steps: StepDTO[];
  theory: string;
  commonMistake?: string;
}

interface ExamResult {
  primary: number;
  maxScore: number;
  grade: number;
  correctCount: number;
  total: number;
  results: ReviewItem[];
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function ExamRunner() {
  const [learnerId, setLearnerId] = useState("");
  const [withPart2, setWithPart2] = useState(false);
  const [phase, setPhase] = useState<"idle" | "running" | "finished">("idle");
  const [tasks, setTasks] = useState<PublicTaskDTO[]>([]);
  const [runId, setRunId] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [openStep, setOpenStep] = useState<number | null>(null);

  useEffect(() => {
    setLearnerId(getLearnerId());
  }, []);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "running" && secondsLeft === 0) void finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, phase]);

  const key = (t: PublicTaskDTO) => `${t.templateId}:${t.seed}`;

  const start = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/exam/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ learnerId: learnerId || getLearnerId(), withPart2 }),
      });
      const data = (await res.json()) as {
        runId?: number | null;
        tasks?: PublicTaskDTO[];
        error?: string;
      };
      if (!res.ok || !data.tasks) throw new Error(data.error ?? "Не удалось собрать вариант");
      setTasks(data.tasks);
      setRunId(data.runId ?? null);
      setAnswers({});
      setIndex(0);
      setSecondsLeft(TOTAL_SECONDS);
      setResult(null);
      setPhase("running");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка сети");
    } finally {
      setBusy(false);
    }
  }, [learnerId, withPart2]);

  const finish = useCallback(async () => {
    setBusy(true);
    try {
      const payload = tasks.map((t) => ({
        templateId: t.templateId,
        seed: t.seed,
        answer: answers[key(t)] ?? "",
      }));
      const res = await fetch("/api/exam/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          runId: runId ?? 0,
          learnerId: learnerId || getLearnerId(),
          answers: payload,
        }),
      });
      const data = (await res.json()) as ExamResult & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Не удалось проверить вариант");
      setResult(data);
      setPhase("finished");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка сети");
    } finally {
      setBusy(false);
    }
  }, [tasks, answers, runId, learnerId]);

  const current = tasks[index];
  const answeredCount = tasks.filter((t) => (answers[key(t)] ?? "").trim() !== "").length;

  if (phase === "idle") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Пробный вариант ОГЭ</h2>
        <p className="mt-2 text-slate-700">
          Вариант собирается как в реальном КИМ: задания 1–5 — один сюжет (план участка), задания 6–19 — алгебра и
          геометрия с кратким ответом, часть 2 — задания с развёрнутым ответом. Время на работу — 3 ч 55 мин.
        </p>
        <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50 p-4 text-slate-800">
          <input
            type="checkbox"
            checked={withPart2}
            onChange={(e) => setWithPart2(e.target.checked)}
            className="accent-slate-900"
          />
          Добавить часть 2 (задания 20–25, по 2 балла)
        </label>
        <p className="mt-3 text-sm text-slate-500">
          Первичный балл: за каждое задание части 1 — 1 балл, части 2 — 2 балла. Отметка «3» — от 8 баллов, «4» — от 15
          (при 2 и более баллах за часть 2), «5» — от 22 (при 3 и более баллах за часть 2).
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() => void start()}
          className="mt-5 rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white shadow transition hover:bg-slate-700 disabled:opacity-40"
        >
          {busy ? "Собираем вариант…" : "Начать вариант"}
        </button>
        {error ? <p className="mt-3 text-rose-700">{error}</p> : null}
      </div>
    );
  }

  if (phase === "running" && current) {
    const value = answers[key(current)] ?? "";
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-slate-900 px-3 py-1 text-sm font-semibold text-white">
              Ответов: {answeredCount} из {tasks.length}
            </span>
            <span className="font-mono text-lg font-bold text-slate-900">
              {pad(Math.floor(secondsLeft / 3600))}:{pad(Math.floor((secondsLeft % 3600) / 60))}:{pad(secondsLeft % 60)}
            </span>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void finish()}
            className="rounded-xl bg-rose-600 px-5 py-2.5 font-semibold text-white shadow transition hover:bg-rose-500 disabled:opacity-40"
          >
            Завершить и проверить
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {tasks.map((t, i) => {
            const done = (answers[key(t)] ?? "").trim() !== "";
            return (
              <button
                key={key(t)}
                type="button"
                onClick={() => setIndex(i)}
                className={`h-9 w-9 rounded-lg text-sm font-bold transition ${
                  i === index
                    ? "bg-slate-900 text-white"
                    : done
                      ? "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {t.spec}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <TaskHeader task={current} />
          <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-slate-900">{current.prompt}</p>
          {current.note ? (
            <p className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-900">{current.note}</p>
          ) : null}
          <Figure html={current.figure} />
          <div className="mt-4 border-t border-dashed border-slate-200 pt-5">
            {current.answerType === "choice" ? (
              <div className="space-y-2">
                {current.options?.map((opt, i) => (
                  <label
                    key={`${current.templateId}-${i}`}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 px-4 py-2.5 hover:border-slate-400"
                  >
                    <input
                      type="radio"
                      className="mt-1 accent-slate-900"
                      name={`exam-${key(current)}`}
                      checked={value === String(i + 1)}
                      onChange={() => setAnswers((prev) => ({ ...prev, [key(current)]: String(i + 1) }))}
                    />
                    <span className="text-slate-900">
                      <b className="mr-1">{i + 1})</b>
                      {opt}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-lg font-semibold text-slate-900">Ответ:</span>
                <input
                  value={value}
                  inputMode={current.answerType === "number" ? "decimal" : "text"}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [key(current)]: e.target.value }))}
                  className="w-48 rounded-lg border-2 border-slate-900/80 bg-white px-3 py-2 text-center text-xl font-semibold text-slate-900 outline-none focus:border-sky-600"
                  placeholder="—"
                  autoComplete="off"
                />
              </div>
            )}
          </div>
          <div className="mt-5 flex justify-between">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="rounded-xl bg-white px-5 py-2.5 font-semibold text-slate-700 ring-1 ring-slate-300 transition hover:bg-slate-50 disabled:opacity-40"
            >
              ← Назад
            </button>
            <button
              type="button"
              disabled={index >= tasks.length - 1}
              onClick={() => setIndex((i) => Math.min(tasks.length - 1, i + 1))}
              className="rounded-xl bg-white px-5 py-2.5 font-semibold text-slate-700 ring-1 ring-slate-300 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Вперёд →
            </button>
          </div>
        </div>
        {error ? <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">{error}</div> : null}
      </div>
    );
  }

  if (result) {
    const gradeText = { 5: "отлично", 4: "хорошо", 3: "удовлетворительно", 2: "неудовлетворительно" }[
      result.grade
    ] ?? "—";
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">Результат варианта</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-900 p-4 text-white">
              <p className="text-sm opacity-80">Отметка</p>
              <p className="text-3xl font-bold">{result.grade}</p>
              <p className="text-xs opacity-80">{gradeText}</p>
            </div>
            <div className="rounded-xl bg-sky-50 p-4">
              <p className="text-sm text-sky-800">Первичный балл</p>
              <p className="text-3xl font-bold text-sky-900">
                {result.primary} / {result.maxScore}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-sm text-emerald-800">Верных ответов</p>
              <p className="text-3xl font-bold text-emerald-900">
                {result.correctCount} / {result.total}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 p-4">
              <p className="text-sm text-amber-800">Ошибок</p>
              <p className="text-3xl font-bold text-amber-900">{result.total - result.correctCount}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result.results.map((r, i) => (
            <div
              key={`${r.templateId}-${i}`}
              className={`rounded-2xl border p-5 ${
                r.isCorrect ? "border-emerald-200 bg-white" : "border-rose-200 bg-white"
              }`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-sm font-bold text-white ${
                    r.isCorrect ? "bg-emerald-600" : "bg-rose-600"
                  }`}
                >
                  {r.isCorrect ? `${r.points} балл(а)` : "0 баллов"}
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-700">
                  Задание {r.spec}
                </span>
                <span className="text-sm text-slate-500">{r.title}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-slate-900">{r.prompt}</p>
              <Figure html={r.figure} />
              <div className="mt-3 flex flex-wrap gap-4 text-slate-900">
                <span>
                  Ваш ответ: <b>{r.userAnswer.trim() === "" ? "—" : r.userAnswer}</b>
                </span>
                <span>
                  Правильный ответ: <b>{r.correctAnswer}</b>
                </span>
              </div>
              {!r.isCorrect ? (
                <button
                  type="button"
                  onClick={() => setOpenStep(openStep === i ? null : i)}
                  className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  {openStep === i ? "Скрыть разбор" : "Показать разбор ошибки"}
                </button>
              ) : null}
              {openStep === i ? (
                <div className="mt-4 space-y-4 rounded-xl bg-slate-50 p-4">
                  <SolutionSteps steps={r.steps} />
                  {r.theory ? (
                    <div className="rounded-lg bg-indigo-50 p-4">
                      <p className="text-sm font-semibold text-indigo-900">Правило</p>
                      <p className="mt-1 text-indigo-950">{r.theory}</p>
                    </div>
                  ) : null}
                  {r.commonMistake ? (
                    <div className="rounded-lg bg-amber-50 p-4">
                      <p className="text-sm font-semibold text-amber-900">Типичная ошибка</p>
                      <p className="mt-1 text-amber-950">{r.commonMistake}</p>
                    </div>
                  ) : null}
                  <a
                    href="/practice"
                    className="inline-block rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-800 ring-1 ring-slate-300"
                  >
                    Решить похожие задания →
                  </a>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <a href="/exam" className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-700">
            Новый вариант
          </a>
          <a href="/practice" className="rounded-xl bg-white px-6 py-3 font-semibold text-slate-800 ring-1 ring-slate-300">
            Вернуться к тренировке
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
      Проверяем вариант…
    </div>
  );
}
