"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getLearnerId } from "@/lib/learner";
import type { StatsDTO } from "@/lib/types";

export function ProgressSummary() {
  const [stats, setStats] = useState<StatsDTO | null>(null);

  useEffect(() => {
    const id = getLearnerId();
    let alive = true;
    fetch(`/api/stats?learnerId=${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((data: StatsDTO) => {
        if (alive) setStats(data);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  if (!stats || stats.totalAttempts === 0) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Ваш прогресс</h2>
        <p className="mt-2 text-slate-600">
          Пока нет решённых заданий. Начните тренировку — статистика по темам, серия верных ответов и работа над
          ошибками появятся здесь автоматически.
        </p>
        <Link
          href="/practice"
          className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2.5 font-semibold text-white transition hover:bg-slate-700"
        >
          Решить первое задание
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Ваш прогресс</h2>
        <Link href="/practice?mode=fix" className="text-sm font-semibold text-sky-700 hover:underline">
          Тренировать только ошибки →
        </Link>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-slate-100 p-4">
          <p className="text-sm text-slate-600">Решено заданий</p>
          <p className="text-2xl font-bold text-slate-900">{stats.totalAttempts}</p>
        </div>
        <div className="rounded-xl bg-emerald-50 p-4">
          <p className="text-sm text-emerald-800">Точность</p>
          <p className="text-2xl font-bold text-emerald-900">{stats.accuracy}%</p>
        </div>
        <div className="rounded-xl bg-amber-50 p-4">
          <p className="text-sm text-amber-800">Серия верных</p>
          <p className="text-2xl font-bold text-amber-900">{stats.streak}</p>
        </div>
        <div className="rounded-xl bg-sky-50 p-4">
          <p className="text-sm text-sky-800">Ошибок в работе</p>
          <p className="text-2xl font-bold text-sky-900">
            {stats.unresolved.reduce((sum, u) => sum + u.count, 0)}
          </p>
        </div>
      </div>

      {stats.needsWork.length > 0 ? (
        <div className="mt-5">
          <h3 className="font-bold text-slate-900">Темы, которые стоит подтянуть</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {stats.needsWork.slice(0, 4).map((t) => (
              <Link
                key={t.topicId}
                href={`/practice?topic=${t.topicId}`}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 transition hover:border-rose-500"
              >
                <p className="font-semibold text-rose-900">{t.title}</p>
                <p className="text-sm text-rose-800">
                  Задания {t.specRange} · верно {t.correct} из {t.total} ({t.accuracy}%)
                </p>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {stats.topics.length > 0 ? (
        <div className="mt-5">
          <h3 className="font-bold text-slate-900">По темам</h3>
          <div className="mt-3 space-y-2">
            {stats.topics.slice(0, 8).map((t) => (
              <div key={t.topicId} className="flex items-center gap-3">
                <span className="w-56 shrink-0 truncate text-sm text-slate-700">{t.title}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${t.accuracy >= 70 ? "bg-emerald-500" : t.accuracy >= 40 ? "bg-amber-500" : "bg-rose-500"}`}
                    style={{ width: `${Math.max(4, t.accuracy)}%` }}
                  />
                </div>
                <span className="w-20 shrink-0 text-right text-sm text-slate-500">
                  {t.correct}/{t.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {stats.recentExams.length > 0 ? (
        <div className="mt-5">
          <h3 className="font-bold text-slate-900">Пробные варианты</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {stats.recentExams.map((e) => (
              <li key={e.id} className="rounded-lg bg-slate-50 px-3 py-2">
                Первичный балл {e.primaryScore} из {e.maxScore} · отметка {e.grade} · заданий {e.totalItems}
                {e.createdAt ? ` · ${new Date(e.createdAt).toLocaleString("ru-RU")}` : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
