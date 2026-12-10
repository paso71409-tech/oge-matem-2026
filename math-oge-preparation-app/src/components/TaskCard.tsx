"use client";

import type { ReactNode } from "react";
import type { PublicTaskDTO, StepDTO } from "@/lib/types";

const DIFFICULTY_LABEL = ["", "базовый", "повышенный", "высокий"];

export function Figure({ html }: { html?: string }) {
  if (!html) return null;
  return <div className="my-4 overflow-x-auto text-slate-800" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function TaskHeader({ task }: { task: PublicTaskDTO }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="rounded-md bg-slate-900 px-2.5 py-1 font-semibold text-white">Задание {task.spec}</span>
      <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">{task.topicTitle}</span>
      <span className="rounded-md bg-amber-100 px-2.5 py-1 font-medium text-amber-800">
        {DIFFICULTY_LABEL[task.difficulty] ?? "базовый"}
      </span>
      {task.part === 2 ? (
        <span className="rounded-md bg-rose-100 px-2.5 py-1 font-medium text-rose-700">часть 2 · 2 балла</span>
      ) : null}
    </div>
  );
}

interface AnswerControlProps {
  task: PublicTaskDTO;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}

export function AnswerControl({ task, value, onChange, disabled }: AnswerControlProps) {
  if (task.answerType === "choice") {
    return (
      <div className="space-y-2">
        {task.options?.map((opt, i) => (
          <label
            key={`${task.templateId}-${i}`}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-2.5 transition ${
              value === String(i + 1)
                ? "border-slate-900 bg-slate-900/5"
                : "border-slate-200 bg-white hover:border-slate-400"
            } ${disabled ? "cursor-default opacity-80" : ""}`}
          >
            <input
              type="radio"
              className="mt-1 accent-slate-900"
              name={`opt-${task.templateId}-${task.seed}`}
              checked={value === String(i + 1)}
              disabled={disabled}
              onChange={() => onChange(String(i + 1))}
            />
            <span className="text-slate-900">
              <b className="mr-1">{i + 1})</b>
              {opt}
            </span>
          </label>
        ))}
      </div>
    );
  }
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="text-lg font-semibold text-slate-900">Ответ:</span>
        <input
          value={value}
          disabled={disabled}
          inputMode={task.answerType === "number" ? "decimal" : "text"}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "−" || e.key === "–") {
              e.preventDefault();
              onChange(value + "−");
            }
          }}
          className="w-48 rounded-lg border-2 border-slate-900/80 bg-white px-3 py-2 text-center text-xl font-semibold tracking-wide text-slate-900 outline-none focus:border-sky-600 disabled:bg-slate-100"
          placeholder="—"
          autoComplete="off"
        />
      </div>
      <p className="mt-2 text-sm text-slate-500">Формат ответа: {task.answerFormat}</p>
    </div>
  );
}

interface TaskCardProps {
  task: PublicTaskDTO;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  highlight?: string;
  /** Свой блок ввода вместо стандартного поля ответа (например, решение по строкам). */
  answerSlot?: ReactNode;
}

export function TaskCard({ task, value, onChange, disabled, highlight, answerSlot }: TaskCardProps) {
  return (
    <div className={`rounded-2xl border bg-white p-5 shadow-sm sm:p-6 ${highlight ?? "border-slate-200"}`}>
      <TaskHeader task={task} />
      <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-slate-900">{task.prompt}</p>
      {task.note ? (
        <p className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-900">{task.note}</p>
      ) : null}
      <Figure html={task.figure} />
      <div className="mt-4 border-t border-dashed border-slate-200 pt-5">
        {answerSlot ?? <AnswerControl task={task} value={value} onChange={onChange} disabled={disabled} />}
      </div>
    </div>
  );
}

export function SolutionSteps({ steps }: { steps: StepDTO[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
            {i + 1}
          </span>
          <div>
            <p className="font-semibold text-slate-900">{s.title}</p>
            <p className="text-slate-700">{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
