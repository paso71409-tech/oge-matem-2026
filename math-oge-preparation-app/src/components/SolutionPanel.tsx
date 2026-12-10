"use client";

import { useState } from "react";
import { SolutionSteps } from "./TaskCard";
import type { CheckResultDTO } from "@/lib/types";

export function SolutionPanel({ result, defaultOpen }: { result: CheckResultDTO; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  return (
    <div
      className={`mt-5 rounded-2xl border p-5 ${
        result.isCorrect ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`rounded-full px-3 py-1 text-sm font-bold ${
            result.isCorrect ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
          }`}
        >
          {result.isCorrect ? "Верно" : "Ошибка"}
        </span>
        <span className="text-slate-900">
          Ваш ответ: <b>{result.userAnswer.trim() === "" ? "—" : result.userAnswer}</b>
        </span>
        <span className="text-slate-900">
          Правильный ответ: <b>{result.correctAnswer}</b>
        </span>
      </div>

      {!result.isCorrect ? (
        <p className="mt-3 text-slate-800">
          Разберём задание по шагам, а ниже вас ждут похожие задачи на закрепление.
        </p>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
      >
        {open ? "Скрыть полное решение" : "Показать полное решение"}
      </button>

      {open ? (
        <div className="mt-4 space-y-4 rounded-xl bg-white p-4 ring-1 ring-slate-200">
          <div>
            <h4 className="mb-3 text-base font-bold text-slate-900">Пошаговое решение</h4>
            <SolutionSteps steps={result.steps} />
          </div>
          {result.theory ? (
            <div className="rounded-lg bg-indigo-50 p-4">
              <p className="text-sm font-semibold text-indigo-900">Правило, которое нужно запомнить</p>
              <p className="mt-1 text-indigo-950">{result.theory}</p>
            </div>
          ) : null}
          {result.commonMistake ? (
            <div className="rounded-lg bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-900">Где чаще всего ошибаются</p>
              <p className="mt-1 text-amber-950">{result.commonMistake}</p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
