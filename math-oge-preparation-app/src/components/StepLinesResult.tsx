"use client";

import type { StepCheckResultDTO, StepLineDTO } from "@/lib/types";

const ICON: Record<StepLineDTO["status"], string> = { ok: "✓", error: "✗", note: "–" };
const ICON_CLASS: Record<StepLineDTO["status"], string> = {
  ok: "bg-emerald-100 text-emerald-700",
  error: "bg-rose-100 text-rose-700",
  note: "bg-slate-100 text-slate-500",
};
const ICON_TITLE: Record<StepLineDTO["status"], string> = {
  ok: "строка верна",
  error: "ошибка в строке",
  note: "строка не проверялась",
};

/** Результаты построчной проверки: каждая строка решения с отметкой и пояснением. */
export function StepLinesResult({ result }: { result: StepCheckResultDTO }) {
  const { lines, firstErrorLine, isCorrect, finalValue } = result;
  const errorCount = lines.filter((l) => l.status === "error").length;

  let banner: { cls: string; text: string };
  if (isCorrect) {
    banner = {
      cls: "border-emerald-200 bg-emerald-50 text-emerald-900",
      text: `Все строки верны${finalValue ? ` — итог ${finalValue} совпадает с ответом задания` : ""}.`,
    };
  } else if (firstErrorLine !== null) {
    banner = {
      cls: "border-rose-200 bg-rose-50 text-rose-900",
      text: `Ошибка в строке ${firstErrorLine}${errorCount > 1 ? ` (ошибок всего: ${errorCount})` : ""}. Исправьте её и нажмите «Проверить снова».`,
    };
  } else if (finalValue !== null) {
    banner = {
      cls: "border-amber-200 bg-amber-50 text-amber-900",
      text: `Строки считаются верно, но итог ${finalValue} не совпадает с ответом задания — проверьте, с чего началось решение.`,
    };
  } else {
    banner = {
      cls: "border-slate-200 bg-slate-50 text-slate-700",
      text: "Не удалось проверить ни одну строку: записывайте каждый шаг в формате «выражение = результат», например 12 + 8 * 3 = 36.",
    };
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900">Проверка построчно</h3>
        <span className="text-sm text-slate-500">Строк: {lines.length}</span>
      </div>
      <div className={`mt-3 rounded-xl border px-4 py-3 text-sm font-medium ${banner.cls}`}>{banner.text}</div>
      <ol className="mt-4 space-y-2">
        {lines.map((l) => (
          <li
            key={l.no}
            className={`rounded-xl border px-3 py-2 ${
              l.status === "error" ? "border-rose-200 bg-rose-50" : "border-slate-100 bg-slate-50"
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 w-5 shrink-0 text-right font-mono text-xs text-slate-400">{l.no}</span>
              <code
                className={`min-w-0 flex-1 whitespace-pre-wrap break-words font-mono text-[15px] leading-relaxed ${
                  l.status === "error" ? "text-rose-900" : "text-slate-800"
                }`}
              >
                {l.text}
              </code>
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${ICON_CLASS[l.status]}`}
                title={ICON_TITLE[l.status]}
              >
                {ICON[l.status]}
              </span>
            </div>
            {l.message ? (
              <p className={`mt-1 pl-8 text-sm ${l.status === "error" ? "text-rose-700" : "text-slate-500"}`}>
                {l.message}
              </p>
            ) : null}
            {l.value !== undefined && !l.message ? (
              <p className="mt-1 pl-8 text-sm text-slate-500">результат: {l.value}</p>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
