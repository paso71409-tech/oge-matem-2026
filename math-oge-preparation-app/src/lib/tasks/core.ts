// Ядро генератора заданий: типы, детерминированный ГСЧ, форматирование чисел.

export type Block = "practice" | "algebra" | "geometry";

export interface Topic {
  id: string;
  title: string;
  block: Block;
  specRange: string;
}

export const TOPICS: Topic[] = [
  { id: "practice", title: "Практико-ориентированные задачи", block: "practice", specRange: "1–5" },
  { id: "numbers", title: "Числа и вычисления", block: "algebra", specRange: "6–7" },
  { id: "formulas", title: "Расчёты по формулам", block: "algebra", specRange: "14" },
  { id: "numline", title: "Числовые неравенства и координатная прямая", block: "algebra", specRange: "8" },
  { id: "seq", title: "Последовательности и прогрессии", block: "algebra", specRange: "12" },
  { id: "functions", title: "Функции и графики", block: "algebra", specRange: "11" },
  { id: "equations", title: "Уравнения, неравенства, системы", block: "algebra", specRange: "9, 13" },
  { id: "algebra-expr", title: "Алгебраические выражения", block: "algebra", specRange: "7, 14" },
  { id: "text", title: "Текстовые задачи", block: "algebra", specRange: "10, 21" },
  { id: "prob-stat", title: "Вероятность и статистика", block: "algebra", specRange: "10" },
  { id: "geo-angles", title: "Геометрия: углы и треугольники", block: "geometry", specRange: "15–16" },
  { id: "geo-area", title: "Геометрия: площади, подобие, трапеции", block: "geometry", specRange: "17–18" },
  { id: "geo-circle", title: "Геометрия: окружность и многоугольники", block: "geometry", specRange: "16–18" },
  { id: "statements", title: "Верные / неверные утверждения", block: "geometry", specRange: "19" },
  { id: "part2-algebra", title: "Часть 2: алгебра", block: "algebra", specRange: "20–22" },
  { id: "part2-geometry", title: "Часть 2: геометрия", block: "geometry", specRange: "23–25" },
];

export const topicById = (id: string): Topic => TOPICS.find((t) => t.id === id) ?? TOPICS[1]!;

export interface TaskStep {
  title: string;
  body: string;
}

export interface TaskDraft {
  prompt: string;
  note?: string;
  figure?: string;
  answerType: "number" | "text" | "choice";
  answer: string;
  answerFormat: string;
  options?: string[];
  steps: TaskStep[];
  theory: string;
  commonMistake?: string;
}

export interface TaskTemplate {
  id: string;
  spec: number;
  topicId: string;
  title: string;
  difficulty: 1 | 2 | 3;
  part: 1 | 2;
  generate: (r: Rng) => TaskDraft;
}

/** Задание целиком — то, что видно серверу. */
export interface GeneratedTask {
  templateId: string;
  seed: number;
  spec: number;
  topicId: string;
  topicTitle: string;
  block: Block;
  part: 1 | 2;
  difficulty: 1 | 2 | 3;
  title: string;
  prompt: string;
  note?: string;
  figure?: string;
  answerType: "number" | "text" | "choice";
  answer: string;
  answerFormat: string;
  options?: string[];
  steps: TaskStep[];
  theory: string;
  commonMistake?: string;
}

/** Задание без ответа — то, что уходит в браузер. */
export type PublicTask = Omit<GeneratedTask, "answer" | "steps" | "theory" | "commonMistake">;

export class Rng {
  private s: number;
  constructor(seed: number) {
    this.s = (seed >>> 0) || 0x9e3779b9;
  }
  next(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  pick<T>(arr: readonly T[]): T {
    return arr[this.int(0, arr.length - 1)] as T;
  }
  shuffle<T>(arr: readonly T[]): T[] {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      const tmp = out[i]!;
      out[i] = out[j]! as T;
      out[j] = tmp as T;
    }
    return out as T[];
  }
  bool(): boolean {
    return this.next() < 0.5;
  }
}

export const gcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
};

/** Число «как в учебнике»: запятая как десятичный разделитель, без хвостовых нулей. */
export function fmt(x: number, digits = 2): string {
  if (!Number.isFinite(x)) return String(x);
  const rounded = Number(x.toFixed(digits));
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded).replace(".", ",");
}

export function fracStr(n: number, d: number): string {
  const g = gcd(n, d) || 1;
  const nn = n / g;
  const dd = d / g;
  if (dd === 1) return String(nn);
  if (dd < 0) return `${-nn}/${-dd}`;
  return `${nn}/${dd}`;
}

/** Знак для красивой записи: +5 / −7 / (без знака). */
export function signed(x: number): string {
  if (x > 0) return `+${x}`;
  if (x < 0) return `−${Math.abs(x)}`;
  return "0";
}

/** «x − 3» вместо «x + -3». */
export function linearTerm(coef: number, varName = "x"): string {
  if (coef === 0) return "";
  if (coef === 1) return varName;
  if (coef === -1) return `−${varName}`;
  const abs = Math.abs(coef);
  return `${coef < 0 ? "−" : "+"}${abs}${varName}`;
}

export const plural = (n: number, one: string, few: string, many: string): string => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
};
