// Сборка банка заданий: генерация экземпляров, проверка ответов, подбор похожих заданий.

import {
  TOPICS,
  Rng,
  topicById,
  type GeneratedTask,
  type PublicTask,
  type TaskTemplate,
} from "./core";
import { ALGEBRA_TEMPLATES } from "./templates-algebra";
import { GEOMETRY_TEMPLATES } from "./templates-geometry";
import { PRACTICE_TEMPLATES } from "./templates-practice";

export const TEMPLATES: TaskTemplate[] = [
  ...PRACTICE_TEMPLATES,
  ...ALGEBRA_TEMPLATES,
  ...GEOMETRY_TEMPLATES,
];

export const templateById = (id: string): TaskTemplate | undefined => TEMPLATES.find((t) => t.id === id);

export function generateTask(templateId: string, seed: number): GeneratedTask | null {
  const tpl = templateById(templateId);
  if (!tpl) return null;
  const r = new Rng(seed);
  const draft = tpl.generate(r);
  const topic = topicById(tpl.topicId);
  return {
    templateId,
    seed,
    spec: tpl.spec,
    topicId: tpl.topicId,
    topicTitle: topic.title,
    block: topic.block,
    part: tpl.part,
    difficulty: tpl.difficulty,
    title: tpl.title,
    prompt: draft.prompt,
    note: draft.note,
    figure: draft.figure,
    answerType: draft.answerType,
    answer: draft.answer,
    answerFormat: draft.answerFormat,
    options: draft.options,
    steps: draft.steps,
    theory: draft.theory,
    commonMistake: draft.commonMistake,
  };
}

export const toPublicTask = (t: GeneratedTask): PublicTask => ({
  templateId: t.templateId,
  seed: t.seed,
  spec: t.spec,
  topicId: t.topicId,
  topicTitle: t.topicTitle,
  block: t.block,
  part: t.part,
  difficulty: t.difficulty,
  title: t.title,
  prompt: t.prompt,
  note: t.note,
  figure: t.figure,
  answerType: t.answerType,
  answerFormat: t.answerFormat,
  options: t.options,
});

const parseNumber = (raw: string): number | null => {
  const s = raw.trim().replace(",", ".").replace(/−|–|—/g, "-");
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  const frac = s.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const d = Number(frac[2]);
    if (d === 0) return null;
    return Number(frac[1]) / d;
  }
  return null;
};

const normalize = (s: string): string =>
  s
    .trim()
    .toLowerCase()
    .replace(/,/g, ".")
    .replace(/−|–|—/g, "-")
    .replace(/\s+/g, "");

/** Сравнение ответа ученика с эталоном — с допуском по формату записи. */
export function answersMatch(userAnswer: string, correct: string, type: "number" | "text" | "choice"): boolean {
  const u = normalize(userAnswer);
  const c = normalize(correct);
  if (u.length === 0) return false;
  if (u === c) return true;
  const un = parseNumber(u);
  const cn = parseNumber(c);
  if (un !== null && cn !== null) {
    return Math.abs(un - cn) <= Math.max(1e-6, Math.abs(cn) * 1e-6);
  }
  if (type === "text") {
    const digitsU = u.replace(/[^0-9]/g, "");
    const digitsC = c.replace(/[^0-9]/g, "");
    if (digitsU.length > 0 && digitsU === digitsC) return true;
  }
  return false;
}

/** Похожие задания: тот же шаблон с новыми числами + соседи по теме. */
export function similarTemplateIds(templateId: string, count = 3): string[] {
  const tpl = templateById(templateId);
  const out: string[] = [templateId];
  if (tpl) {
    const siblings = TEMPLATES.filter((t) => t.topicId === tpl.topicId && t.id !== templateId).map((t) => t.id);
    for (const id of siblings) {
      if (out.length < count) out.push(id);
    }
    while (out.length < count) out.push(templateId);
  }
  return out.slice(0, count);
}

export interface VariantTask {
  templateId: string;
  seed: number;
  spec: number;
}

/** Вариант как в КИМ: задания 1–5 — один сюжет, дальше алгебра и геометрия. */
export function buildVariant(seed: number, withPart2: boolean): VariantTask[] {
  const r = new Rng(seed);
  const storySeed = r.int(1, 1_000_000);
  const out: VariantTask[] = PRACTICE_TEMPLATES.map((t) => ({
    templateId: t.id,
    seed: storySeed,
    spec: t.spec,
  }));
  for (let spec = 6; spec <= 19; spec++) {
    const pool = TEMPLATES.filter((t) => t.spec === spec && t.part === 1);
    if (pool.length === 0) continue;
    const chosen = pool[r.int(0, pool.length - 1)]!;
    out.push({ templateId: chosen.id, seed: r.int(1, 1_000_000), spec });
  }
  if (withPart2) {
    const part2 = [20, 21, 22, 23, 24, 25];
    for (const spec of part2) {
      const pool = TEMPLATES.filter((t) => t.spec === spec && t.part === 2);
      if (pool.length === 0) continue;
      const chosen = pool[r.int(0, pool.length - 1)]!;
      out.push({ templateId: chosen.id, seed: r.int(1, 1_000_000), spec });
    }
  }
  return out.sort((a, b) => a.spec - b.spec);
}

/** Перевод первичного балла в отметку (ориентировочная шкала ОГЭ по математике). */
export function scoreToGrade(primary: number, maxPrimary: number, part2Points: number): number {
  const full = maxPrimary >= 30;
  if (primary >= (full ? 22 : 18) && part2Points >= 2) return 5;
  if (primary >= (full ? 15 : 12)) return 4;
  if (primary >= 8) return 3;
  return 2;
}

export const TOPIC_LIST = TOPICS;
export const templatesByTopic = (topicId: string) => TEMPLATES.filter((t) => t.topicId === topicId);
