// Пошаговая проверка решения: каждая строка — шаг «выражение = результат».
// Для каждой строки вычисляем обе части и указываем, в какой строке ошибка.

import { evalExpression } from "./expr";
import { answersMatch } from "./tasks";
import type { AnswerType } from "./types";

export interface StepLineCheck {
  no: number;
  text: string;
  status: "ok" | "error" | "note";
  message?: string;
  value?: string;
}

export interface SolutionCheckOutcome {
  lines: StepLineCheck[];
  firstErrorLine: number | null;
  finalValue: string | null;
  answerText: string;
  finalMatches: boolean;
  isCorrect: boolean;
}

interface AltResult {
  status: "ok" | "error" | "note";
  message?: string;
  values: number[];
}

const PREFIX_RE =
  /^\s*(ответ|итого|итог|получаем|получилось|получим|значит|следовательно|итак|решение|считаем|вычисляем|находим|найдём|найдите|пусть|имеем)\s*[:=,–-]*\s*(?![а-яё])/i;

const UNIT_TOKENS = new Set([
  "руб",
  "рублей",
  "рубл",
  "р",
  "км",
  "м",
  "см",
  "км",
  "кг",
  "г",
  "л",
  "мин",
  "ч",
  "час",
  "часа",
  "часов",
  "год",
  "года",
  "лет",
  "день",
  "дня",
  "дней",
]);

const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";
const LETTERS_RE = /[a-zа-яё]/i;
const CMP_RE = /[<>≤≥≠≈]/;
const ALT_SPLIT_RE = /\s+или\s+|;|,(?!\d)/i;
const X_LEFT_RE = /^[xх]\d*$/i;

const clip = (s: string, n = 70): string => (s.length > n ? `${s.slice(0, n)}…` : s);

/** Подготовка строки: служебные слова, индексы, «от», стрелки. Единицы измерения не трогаем. */
export function prepareLine(raw: string): string {
  let s = raw.replace(/\r/g, "").trim();
  s = s.replace(PREFIX_RE, "");
  s = s.replace(/[₀-₉]/g, (d) => String(SUBSCRIPTS.indexOf(d)));
  const tokens: string[] = [];
  for (const tok of s.split(/\s+/)) {
    if (!tok) continue;
    const bare = tok.replace(/[.,;!?]+$/, "").toLowerCase();
    if (bare === "от") tokens.push("*"); // 20% от 100
    else tokens.push(tok);
  }
  s = tokens.join(" ");
  s = s.replace(/[→⇒]/g, "=");
  return s;
}

/** Убирает единицы измерения из части строки, возвращает их список. */
function stripUnits(seg: string): { clean: string; units: string[] } {
  const units: string[] = [];
  const kept: string[] = [];
  for (const tok of seg.split(/\s+/)) {
    if (!tok) continue;
    const bare = tok.replace(/[.,;!?]+$/, "").toLowerCase();
    if (UNIT_TOKENS.has(bare)) units.push(bare);
    else kept.push(tok);
  }
  const clean = kept
    .join(" ")
    .replace(/^[,;.]+|[,;.]+$/g, "")
    .trim();
  return { clean, units };
}

/** Отформатированное значение для показа: целое без точки, иначе запятая. */
export function fmtVal(v: number): string {
  if (!Number.isFinite(v)) return String(v);
  if (Number.isInteger(v)) return String(v);
  if (Math.abs(v) >= 1e15) return String(v).replace(".", ",");
  const s = v.toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
  return s.replace(".", ",");
}

/** Точное представление для сравнения с ответом задания. */
function fmtMatch(v: number): string {
  if (!Number.isFinite(v)) return "";
  if (Number.isInteger(v)) return String(v);
  const s = Math.abs(v) < 1e15 ? v.toFixed(12).replace(/0+$/, "").replace(/\.$/, "") : String(v);
  return s.replace(".", ",");
}

const nearlyEqual = (a: number, b: number): boolean =>
  Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Есть ли в тексте число v отдельным «словом» (не внутри другого числа). */
const containsNumberToken = (text: string, v: number): boolean => {
  const t = text.replace(/[\u2212\u2013\u2014]/g, "-").replace(/,/g, ".").replace(/\s+/g, "");
  const forms = new Set<string>([fmtVal(v).replace(",", "."), String(v)]);
  if (!Number.isInteger(v) && Number.isFinite(v)) forms.add(Number(v.toFixed(6)).toString());
  for (const f of forms) {
    if (!f) continue;
    const re = new RegExp(`(^|[^0-9.-])${escapeRe(f)}([^0-9.]|$)`);
    if (re.test(t)) return true;
  }
  return false;
};

/**
 * Смежные части цепочки согласованы, если они равны
 * или правая часть продолжает вычисление (содержит результат левой).
 * Так проверяются цепочки вида «24 + 6 = 30 : 5 = 6».
 */
const pairOk = (a: number, b: number, bText: string): boolean =>
  nearlyEqual(a, b) || containsNumberToken(bText, a);

/** Проверяет одну часть решения (без «или»). */
function processSingle(prepared: string): AltResult {
  if (CMP_RE.test(prepared)) {
    return { status: "note", message: "неравенство проверить автоматически нельзя", values: [] };
  }

  const rawSegs = prepared.split("=").map((s) => s.trim());
  const segs = rawSegs.map(stripUnits);
  const clean = (i: number): string => segs[i]?.clean ?? "";

  const fail = (seg: string, error: string): AltResult => ({
    status: "error",
    message: `не удалось разобрать «${clip(seg)}»: ${error}`,
    values: [],
  });

  // строка вида «= 6»
  if (rawSegs.length === 2 && rawSegs[0] === "") {
    const rhsRaw = rawSegs[1] ?? "";
    const rhs = clean(1);
    if (rhs === "") {
      return rhsRaw !== ""
        ? { status: "note", message: "строка не проверяется", values: [] }
        : { status: "error", message: "после «=» не записан результат", values: [] };
    }
    if (LETTERS_RE.test(rhs)) return { status: "note", message: "строка с буквами не проверяется", values: [] };
    const r = evalExpression(rhs);
    if (!r.ok) return fail(rhs, r.error);
    return { status: "note", message: `результат: ${fmtVal(r.value)}`, values: [r.value] };
  }

  if (segs.every((s) => s.clean === "")) {
    return { status: "note", message: "не удалось разобрать строку", values: [] };
  }

  const segHasLetters = segs.map((s) => LETTERS_RE.test(s.clean));
  const hasLetters = segHasLetters.some(Boolean);
  const evalIdx = segs.map((s, i) => (s.clean !== "" && !segHasLetters[i] ? i : -1)).filter((i) => i >= 0);

  // Проверять можно, только если единицы (если они есть) совпадают по всем частям:
  // «150 · 2 = 300 руб» — можно, «3 ч = 180 мин» — нельзя (другие единицы).
  const unitsConflict = (idxs: number[]): boolean => {
    const sigs = new Set<string>();
    for (const i of idxs) {
      const u = segs[i]!.units;
      if (u.length > 0) sigs.add([...u].sort().join(","));
    }
    return sigs.size > 1;
  };
  const unitsNote: AltResult = {
    status: "note",
    message: "разные единицы измерения — строку проверить нельзя",
    values: [],
  };

  const evaluate = (idxs: number[]): number[] | AltResult => {
    const vals: number[] = [];
    for (const i of idxs) {
      const s = segs[i]!.clean;
      const r = evalExpression(s);
      if (!r.ok) return fail(s, r.error);
      vals.push(r.value);
    }
    return vals;
  };

  /** Сверка соседних частей цепочки; при расхождении — ошибка с указанием строки. */
  const checkChain = (idxs: number[], vals: number[]): AltResult | null => {
    for (let k = 0; k + 1 < vals.length; k++) {
      if (!pairOk(vals[k]!, vals[k + 1]!, clean(idxs[k + 1]!))) {
        return {
          status: "error",
          message: `неверно: ${clean(idxs[k]!)} = ${fmtVal(vals[k]!)}, а не ${clean(idxs[k + 1]!)}`,
          values: [],
        };
      }
    }
    return null;
  };

  if (!hasLetters) {
    if (segs.length === 1) {
      const s0 = clean(0);
      const r = evalExpression(s0);
      if (!r.ok) return fail(s0, r.error);
      return { status: "ok", message: `= ${fmtVal(r.value)}`, values: [r.value] };
    }
    if (unitsConflict(evalIdx)) return unitsNote;
    for (let i = 0; i < segs.length; i++) {
      if (clean(i) === "") {
        return {
          status: "error",
          message: i === 0 ? "нет выражения перед «=»" : "после «=» не записан результат",
          values: [],
        };
      }
    }
    const ev = evaluate(evalIdx);
    if (!Array.isArray(ev)) return ev;
    const bad = checkChain(evalIdx, ev);
    if (bad) return bad;
    return { status: "ok", values: [ev[ev.length - 1]!] };
  }

  // Строка с буквами (уравнение, формула, комментарий).
  if (evalIdx.length >= 2) {
    if (unitsConflict(evalIdx)) return unitsNote;
    const ev = evaluate(evalIdx);
    if (!Array.isArray(ev)) return ev;
    const bad = checkChain(evalIdx, ev);
    if (bad) return bad;
    return { status: "ok", values: X_LEFT_RE.test(clean(0)) ? [ev[ev.length - 1]!] : [] };
  }

  const leftIsX = X_LEFT_RE.test(clean(0));
  if (evalIdx.length === 1 && leftIsX) {
    const s = clean(evalIdx[0]!);
    const r = evalExpression(s);
    if (!r.ok) return fail(s, r.error);
    return { status: "note", message: `результат: ${fmtVal(r.value)}`, values: [r.value] };
  }

  return { status: "note", message: "строка с буквами не проверяется", values: [] };
}

/**
 * Проверяет решение, записанное построчно.
 * Каждая непустая строка — шаг вида «выражение = результат»;
 * строки с буквами (уравнения) дополнительно сверяются с ответом задания.
 */
export function checkSolutionLines(
  rawLines: string[],
  task: { answer: string; answerType: AnswerType },
): SolutionCheckOutcome {
  const lines: StepLineCheck[] = [];
  let firstErrorLine: number | null = null;
  let lastValues: number[] = [];
  let lastCandidate = "";

  const record = (
    no: number,
    text: string,
    status: StepLineCheck["status"],
    message: string | undefined,
    values: number[],
  ): void => {
    const entry: StepLineCheck = { no, text, status };
    if (message) entry.message = message;
    if (values.length > 0) {
      entry.value = values.map(fmtVal).join(" или ");
      lastValues = values;
    }
    lines.push(entry);
    if (status === "error" && firstErrorLine === null) firstErrorLine = no;
  };

  rawLines.forEach((line, idx) => {
    const no = idx + 1;
    const text = line.replace(/\r/g, "").trim();
    const prepared = prepareLine(text);
    if (!prepared.trim()) return;
    lastCandidate = prepared.trim();

    const alts = prepared
      .split(ALT_SPLIT_RE)
      .map((s) => s.trim())
      .filter((s) => s !== "");
    if (alts.length === 0) return;

    const results = alts.map(processSingle);
    const firstErr = results.find((r) => r.status === "error");
    if (firstErr) {
      record(no, text, "error", firstErr.message, []);
      return;
    }
    const values = results.flatMap((r) => r.values);
    if (results.every((r) => r.status === "ok")) {
      const msg = results
        .map((r) => r.message)
        .filter((m): m is string => Boolean(m))
        .join("; ");
      record(no, text, "ok", msg || undefined, values);
      return;
    }
    if (values.length > 0) {
      record(no, text, "note", `результат: ${values.map(fmtVal).join(" или ")}`, values);
      return;
    }
    const msg = results.map((r) => r.message).find((m) => Boolean(m));
    record(no, text, "note", msg ?? "строка не проверяется", []);
  });

  const finalValue = lastValues.length > 0 ? lastValues.map(fmtVal).join(" или ") : null;
  const numMatch = lastValues.some((v) => answersMatch(fmtMatch(v), task.answer, task.answerType));
  const rawMatch = answersMatch(lastCandidate, task.answer, task.answerType);
  const finalMatches = numMatch || rawMatch;
  const hasError = lines.some((l) => l.status === "error");
  const isCorrect = !hasError && finalMatches;

  return {
    lines,
    firstErrorLine,
    finalValue,
    answerText: finalValue ?? (rawMatch ? lastCandidate : ""),
    finalMatches,
    isCorrect,
  };
}
