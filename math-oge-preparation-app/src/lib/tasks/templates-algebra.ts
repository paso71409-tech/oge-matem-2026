// Шаблоны заданий: числа, вычисления, алгебра, текстовые задачи, вероятность.
// Формулировки повторяют типовые задания банка ОГЭ (ФИПИ), числа генерируются заново.

import { Rng, fmt, fracStr, signed, type TaskTemplate } from "./core";
import { gridFigure, numberLine } from "./figures";

/** Пытаемся сгенерировать «красивый» вариант, иначе отдаём запасной. */
function retry<T>(make: () => T | null, fallback: () => T): T {
  for (let i = 0; i < 600; i++) {
    const v = make();
    if (v !== null) return v;
  }
  return fallback();
}

const wrapRow = (items: string[]): string =>
  `<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">${items.join("")}</div>`;

export const ALGEBRA_TEMPLATES: TaskTemplate[] = [
  // ─────────────────────────── Числа и вычисления ───────────────────────────
  {
    id: "frac-add",
    spec: 6,
    topicId: "numbers",
    title: "Сложение обыкновенных дробей",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const b = r.int(3, 9);
      const d = retry(() => {
        const v = r.int(3, 9);
        return v === b ? null : v;
      }, () => (b === 9 ? 4 : 9));
      const a = r.int(1, b - 1);
      const c = r.int(1, d - 1);
      const num = a * d + c * b;
      const den = b * d;
      return {
        prompt: `Найдите значение выражения ${a}/${b} + ${c}/${d}.`,
        answerType: "text",
        answer: fracStr(num, den),
        answerFormat: "обыкновенная дробь или десятичная (например, 3/4 или 0,75)",
        steps: [
          { title: "Приводим дроби к общему знаменателю", body: `Общий знаменатель: ${b} · ${d} = ${den}.` },
          {
            title: "Записываем дополнительные множители",
            body: `Первая дробь: ${a}·${d} = ${a * d}/${den}. Вторая дробь: ${c}·${b} = ${c * b}/${den}.`,
          },
          { title: "Складываем числители", body: `${a * d} + ${c * b} = ${num}, то есть ${num}/${den}.` },
          { title: "Сокращаем дробь", body: `НОД(${num}; ${den}) — сокращаем и получаем ${fracStr(num, den)}.` },
        ],
        theory:
          "Чтобы сложить дроби с разными знаменателями, приводим их к общему знаменателю и складываем числители: a/b + c/d = (ad + cb)/(bd).",
        commonMistake: "Нельзя складывать числитель с числителем и знаменатель со знаменателем: (a+c)/(b+d) — ошибка.",
      };
    },
  },
  {
    id: "frac-div",
    spec: 6,
    topicId: "numbers",
    title: "Деление обыкновенных дробей",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const b = r.int(3, 9);
      const a = r.int(1, 2 * b);
      const c = r.int(3, 9);
      const d = r.int(2, 9);
      return {
        prompt: `Найдите значение выражения ${a}/${b} : ${c}/${d}.`,
        answerType: "text",
        answer: fracStr(a * d, b * c),
        answerFormat: "обыкновенная дробь или десятичная",
        steps: [
          { title: "Заменяем деление умножением", body: `${a}/${b} : ${c}/${d} = ${a}/${b} · ${d}/${c}.` },
          { title: "Умножаем числители и знаменатели", body: `Числитель: ${a}·${d} = ${a * d}; знаменатель: ${b}·${c} = ${b * c}.` },
          { title: "Сокращаем", body: `Получаем ${fracStr(a * d, b * c)}.` },
        ],
        theory: "Чтобы разделить дробь на дробь, нужно делимое умножить на дробь, обратную делителю.",
        commonMistake: "Частая ошибка — «переворачивать» первую дробь вместо второй.",
      };
    },
  },
  {
    id: "dec-arith",
    spec: 6,
    topicId: "numbers",
    title: "Действия с десятичными дробями",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const a = r.int(12, 45) / 10;
      const b = r.int(11, 25) / 10;
      const c = r.int(8, 60) / 10;
      const sign = r.bool() ? "+" : "−";
      const value = sign === "+" ? a * b + c : a * b - c;
      return {
        prompt: `Найдите значение выражения ${fmt(a)} · ${fmt(b)} ${sign} ${fmt(c)}.`,
        answerType: "number",
        answer: fmt(value, 2),
        answerFormat: "десятичная дробь, например 3,84",
        steps: [
          { title: "Считаем умножение", body: `${fmt(a)} · ${fmt(b)} = ${fmt(a * b)}.` },
          {
            title: sign === "+" ? "Прибавляем" : "Вычитаем",
            body: `${fmt(a * b)} ${sign} ${fmt(c)} = ${fmt(value)}.`,
          },
        ],
        theory: "При умножении десятичных дробей умножаем числа без запятой и отделяем запятой столько цифр, сколько их после запятой в обоих множителях.",
        commonMistake: "Запятую ставят не в том месте: в произведении десятичных дробей нужно отделить столько цифр, сколько их после запятой в обоих множителях.",
      };
    },
  },
  {
    id: "pow-quot",
    spec: 6,
    topicId: "numbers",
    title: "Степени с одинаковым основанием",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const base = r.int(2, 6);
      const p = r.int(3, 9);
      const q = r.int(2, 5);
      const k = retry(() => {
        const v = r.int(1, 3);
        return p + q - v < 1 ? null : v;
      }, () => 1);
      const res = p + q - k;
      return {
        prompt: `Найдите значение выражения ${base}^${p} · ${base}^${q} / ${base}^${k}.`,
        answerType: "number",
        answer: String(Math.pow(base, res)),
        answerFormat: "целое число",
        steps: [
          { title: "При умножении степеней показатели складываются", body: `${base}^${p} · ${base}^${q} = ${base}^${p + q}.` },
          { title: "При делении показатели вычитаются", body: `${base}^${p + q} : ${base}^${k} = ${base}^${p + q - k} = ${base}^${res}.` },
          { title: "Вычисляем", body: `${base}^${res} = ${Math.pow(base, res)}.` },
        ],
        theory: "aᵐ · aⁿ = aᵐ⁺ⁿ;  aᵐ : aⁿ = aᵐ⁻ⁿ (при a ≠ 0).",
        commonMistake: "Показатели нельзя перемножать при умножении степеней — их складывают.",
      };
    },
  },
  {
    id: "pow-nested",
    spec: 6,
    topicId: "numbers",
    title: "Степень в степени",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const base = r.int(2, 5);
      const p = r.int(2, 5);
      const q = r.int(2, 4);
      const extra = r.int(1, 4);
      const res = p * q + extra;
      return {
        prompt: `Найдите значение выражения ((${base}^${p})^${q} · ${base}^${extra}) / ${base}^${res}.`,
        answerType: "number",
        answer: "1",
        answerFormat: "целое число",
        steps: [
          { title: "Степень степени", body: `(${base}^${p})^${q} = ${base}^${p * q}.` },
          { title: "Умножение степеней", body: `${base}^${p * q} · ${base}^${extra} = ${base}^${p * q + extra}.` },
          { title: "Деление степеней", body: `${base}^${p * q + extra} : ${base}^${res} = ${base}^0 = 1.` },
        ],
        theory: "(aᵐ)ⁿ = aᵐⁿ; aᵐ : aᵐ = a⁰ = 1.",
        commonMistake: "Показатели при возведении степени в степень перемножают (а не складывают): (aᵐ)ⁿ = aᵐⁿ.",
      };
    },
  },
  {
    id: "sqrt-prod",
    spec: 7,
    topicId: "numbers",
    title: "Корень из произведения",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const k = r.pick([2, 2, 3, 4]);
      const maxA = Math.max(3, Math.floor(99 / (k * k)));
      const a = r.int(2, maxA);
      const b = a * k * k;
      return {
        prompt: `Найдите значение выражения √${a} · √${b}.`,
        answerType: "number",
        answer: String(a * k),
        answerFormat: "целое число",
        steps: [
          { title: "Вносим множители под один корень", body: `√${a} · √${b} = √(${a} · ${b}) = √${a * b}.` },
          { title: "Раскладываем на множители", body: `${a * b} = ${a} · ${k * k}·${a} ... то есть ${a * b} = ${a * k}². Ищем число, квадрат которого равен ${a * b}.` },
          { title: "Извлекаем корень", body: `√${a * b} = ${a * k}.` },
        ],
        theory: "√a · √b = √(ab). Если подкоренное выражение — точный квадрат, корень извлекается ровно.",
        commonMistake: "Перемножают числа под корнем и забывают проверить, получается ли точный квадрат.",
      };
    },
  },
  {
    id: "sqrt-square-quot",
    spec: 7,
    topicId: "numbers",
    title: "Квадрат выражения с корнем",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const k = r.int(2, 4);
      const m = r.pick([2, 3, 5, 6, 7]);
      const prod = k * k * m;
      const divisors: number[] = [];
      for (let t = 2; t <= 9; t++) if (prod % t === 0) divisors.push(t);
      const t = divisors.length ? r.pick(divisors) : 2;
      const j = prod / t;
      return {
        prompt: `Найдите значение выражения (${k}√${m})² / ${j}.`,
        answerType: "number",
        answer: String(t),
        answerFormat: "целое число",
        steps: [
          { title: "Раскрываем квадрат", body: `(${k}√${m})² = ${k}² · (√${m})² = ${k * k} · ${m} = ${prod}.` },
          { title: "Делим", body: `${prod} : ${j} = ${t}.` },
        ],
        theory: "(a√b)² = a²b, так как (√b)² = b.",
        commonMistake: "Забывают возвести в квадрат множитель перед корнем.",
      };
    },
  },

  // ─────────────── Числовые неравенства, координатная прямая ───────────────
  {
    id: "root-interval",
    spec: 8,
    topicId: "numline",
    title: "Промежуток, которому принадлежит корень",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const n = retry(() => {
        const v = r.int(20, 130);
        return Number.isInteger(Math.sqrt(v)) ? null : v;
      }, () => 58);
      const c = Math.floor(Math.sqrt(n));
      const raw = [
        `[${c - 1}; ${c}]`,
        `[${c}; ${c + 1}]`,
        `[${c + 1}; ${c + 2}]`,
        `[${c - 2}; ${c - 1}]`,
      ];
      const uniq = Array.from(new Set(raw));
      const options = r.shuffle(uniq);
      const correct = `[${c}; ${c + 1}]`;
      return {
        prompt: `Какому из данных промежутков принадлежит число √${n}?`,
        answerType: "choice",
        answer: String(options.indexOf(correct) + 1),
        options,
        answerFormat: "номер выбранного варианта",
        steps: [
          { title: "Ищем соседние квадраты", body: `${c}² = ${c * c} < ${n} < ${c + 1}² = ${(c + 1) * (c + 1)}.` },
          { title: "Делаем вывод", body: `Значит ${c} < √${n} < ${c + 1}, число лежит в промежутке ${correct}.` },
        ],
        theory: "√n зажимают между двумя последовательными целыми числами, сравнивая n с их квадратами.",
        commonMistake: "Делят число под корнем на 2 вместо сравнения квадратов соседних чисел.",
      };
    },
  },
  {
    id: "rational-choice",
    spec: 8,
    topicId: "numline",
    title: "Рациональное значение выражения",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const m = r.pick([2, 3, 5, 6, 7]);
      const kk = retry(() => {
        const v = r.pick([2, 3, 5, 6, 7, 10]);
        return v === m ? null : v;
      }, () => (m === 2 ? 3 : 2));
      const t = r.int(2, 4);
      const rational = `√${m} · √${m * t * t}`;
      const raw = [
        rational,
        `(√${m} + √${kk})²`,
        `(√${kk} − √${m})²`,
        `√${m * kk} : √${m}`,
      ];
      const options = r.shuffle(Array.from(new Set(raw)));
      const correct = rational;
      return {
        prompt: "Значение какого из данных выражений является рациональным числом?",
        answerType: "choice",
        answer: String(options.indexOf(correct) + 1),
        options,
        answerFormat: "номер выбранного варианта",
        steps: [
          { title: "Проверяем произведение корней", body: `√${m} · √${m * t * t} = √${m * m * t * t} = ${m * t} — целое число, значит оно рациональное.` },
          { title: "Проверяем остальные", body: `(√${m}+√${kk})² = ${m + kk} + 2√${m * kk} — остаётся корень; (√${kk}−√${m})² = ${kk + m} − 2√${m * kk}; √${m * kk} : √${m} = √${kk}. Все они иррациональны.` },
        ],
        theory: "Произведение √a·√b = √(ab) рационально, если ab — точный квадрат.",
        commonMistake: "Забывают про удвоенное произведение при раскрытии (a ± b)².",
      };
    },
  },
  {
    id: "numline-signs",
    spec: 8,
    topicId: "numline",
    title: "Сравнение чисел на координатной прямой",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const a = r.int(-9, -2);
      const b = r.int(Math.abs(a), 9);
      const raw = [`a − b > 0`, `a² · b < 0`, `a + b < 0`, `b : a < 0`];
      const truth = [a - b > 0, a * a * b < 0, a + b < 0, b / a < 0];
      const correctIndex = truth.findIndex(Boolean);
      const options = raw;
      return {
        prompt: "На координатной прямой отмечены числа a и b. Какое из приведённых утверждений верно?",
        figure: numberLine({ marks: [{ value: a, label: "a" }, { value: b, label: "b" }] }),
        answerType: "choice",
        answer: String(correctIndex + 1),
        options,
        answerFormat: "номер неверного утверждения",
        steps: [
          { title: "Определяем знаки", body: `a = ${a} < 0, b = ${b} > 0, поэтому |a| = ${Math.abs(a)} и |b| = ${b}.` },
          { title: "Проверяем каждое", body: raw.map((t, i) => `${t} — ${truth[i] ? "верно" : "неверно"}`).join("; ") },
          { title: "Ответ", body: `Неверно утверждение №${correctIndex + 1}.` },
        ],
        theory: "Число правее на координатной прямой — больше. Отрицательное в квадрате становится положительным.",
        commonMistake: "При возведении отрицательного числа в квадрат забывают менять знак на плюс.",
      };
    },
  },

  // ─────────────────────────── Прогрессии ───────────────────────────
  {
    id: "seq-ar-term",
    spec: 12,
    topicId: "seq",
    title: "Арифметическая прогрессия: n-й член",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const a1 = r.int(-12, 12);
      const d = r.int(2, 9) * (r.bool() ? 1 : -1);
      const n = r.int(9, 40);
      const an = a1 + (n - 1) * d;
      return {
        prompt: `Дана арифметическая прогрессия (aₙ), в которой a₁ = ${a1}, d = ${d}. Найдите a₍${n}₎.`,
        answerType: "number",
        answer: String(an),
        answerFormat: "целое число",
        steps: [
          { title: "Формула n-го члена", body: "aₙ = a₁ + (n − 1)d." },
          { title: "Подставляем", body: `a₍${n}₎ = ${a1} + ${n - 1} · ${d} = ${a1} + ${(n - 1) * d} = ${an}.` },
        ],
        theory: "Арифметическая прогрессия: aₙ = a₁ + (n − 1)d, где d — разность.",
        commonMistake: "Берут (n − 1) вместо n или наоборот: в формулу входит именно n − 1.",
      };
    },
  },
  {
    id: "seq-ar-sum",
    spec: 12,
    topicId: "seq",
    title: "Арифметическая прогрессия: сумма",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const a1 = r.int(-10, 10);
      const d = r.int(2, 8) * (r.bool() ? 1 : -1);
      const n = r.int(8, 25);
      const an = a1 + (n - 1) * d;
      const s = (n * (a1 + an)) / 2;
      return {
        prompt: `Дана арифметическая прогрессия (aₙ), в которой a₁ = ${a1}, d = ${d}. Найдите сумму первых ${n} членов.`,
        answerType: "number",
        answer: fmt(s),
        answerFormat: "целое число",
        steps: [
          { title: "Находим последний член", body: `a₍${n}₎ = ${a1} + ${n - 1}·${d} = ${an}.` },
          { title: "Формула суммы", body: `Sₙ = (a₁ + aₙ)·n/2 = (${a1} + (${an}))·${n}/2.` },
          { title: "Считаем", body: `Sₙ = ${fmt(s)}.` },
        ],
        theory: "Sₙ = (a₁ + aₙ)·n / 2 = n·(2a₁ + (n−1)d)/2.",
        commonMistake: "Забывают делить на 2 или берут вместо aₙ значение a₁.",
      };
    },
  },
  {
    id: "seq-ar-diff",
    spec: 12,
    topicId: "seq",
    title: "Арифметическая прогрессия: разность",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const a1 = r.int(-8, 8);
      const d = r.int(2, 7);
      const i = r.int(2, 6);
      const j = i + r.int(2, 6);
      const ai = a1 + (i - 1) * d;
      const aj = a1 + (j - 1) * d;
      return {
        prompt: `В арифметической прогрессии (aₙ) известно, что a₍${i}₎ = ${ai}, a₍${j}₎ = ${aj}. Найдите разность прогрессии.`,
        answerType: "number",
        answer: String(d),
        answerFormat: "целое число",
        steps: [
          { title: "Записываем оба члена", body: `a₍${i}₎ = a₁ + ${i - 1}d = ${ai}; a₍${j}₎ = a₁ + ${j - 1}d = ${aj}.` },
          { title: "Вычитаем", body: `a₍${j}₎ − a₍${i}₎ = (${j - i})d = ${aj} − ${ai} = ${aj - ai}.` },
          { title: "Находим d", body: `d = ${aj - ai} : ${j - i} = ${d}.` },
        ],
        theory: "Разность соседних членов постоянна: d = (aₘ − aₖ)/(m − k).",
        commonMistake: "Делят на m + k вместо m − k.",
      };
    },
  },
  {
    id: "seq-geo-term",
    spec: 12,
    topicId: "seq",
    title: "Геометрическая прогрессия",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const b1 = r.int(1, 6);
      const q = r.pick([2, 3, -2]);
      const n = r.int(4, 7);
      const bn = b1 * Math.pow(q, n - 1);
      return {
        prompt: `В геометрической прогрессии (bₙ) b₁ = ${b1}, знаменатель q = ${q}. Найдите b₍${n}₎.`,
        answerType: "number",
        answer: String(bn),
        answerFormat: "целое число",
        steps: [
          { title: "Формула n-го члена", body: "bₙ = b₁ · qⁿ⁻¹." },
          { title: "Подставляем", body: `b₍${n}₎ = ${b1} · (${q})^${n - 1} = ${b1} · ${Math.pow(q, n - 1)} = ${bn}.` },
        ],
        theory: "bₙ = b₁ · qⁿ⁻¹. Отрицательный знаменатель меняет знак члена каждый раз.",
        commonMistake: "Пишут qⁿ вместо qⁿ⁻¹ — получают степень больше на один.",
      };
    },
  },

  // ─────────────────────────── Функции и графики ───────────────────────────
  {
    id: "graph-line-k",
    spec: 11,
    topicId: "functions",
    title: "График линейной функции: коэффициент k",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const half = r.bool();
      const k = half ? (r.bool() ? 0.5 : -0.5) : r.int(1, 4) * (r.bool() ? 1 : -1);
      const b = r.int(-5, 5);
      const x1 = half ? r.int(-3, 3) * 2 : r.int(-6, 6);
      const x2 = half ? x1 + 2 : x1 + r.int(1, 3);
      const y1 = k * x1 + b;
      const y2 = k * x2 + b;
      const answer = fmt(k);
      return {
        prompt:
          "На рисунке изображён график функции y = kx + b, проходящий через отмеченные точки. Найдите значение k.",
        figure: gridFigure((x) => k * x + b, {
          xMin: -8,
          xMax: 8,
          yMin: -8,
          yMax: 8,
          points: [
            { x: x1, y: y1, label: `(${x1}; ${fmt(y1)})` },
            { x: x2, y: y2, label: `(${x2}; ${fmt(y2)})` },
          ],
        }),
        answerType: "number",
        answer,
        answerFormat: "число, например 0,5 или −2",
        steps: [
          { title: "Берём отмеченные точки", body: `Точки (${x1}; ${fmt(y1)}) и (${x2}; ${fmt(y2)}) лежат на графике.` },
          {
            title: "Формула коэффициента",
            body: `k = Δy / Δx = (${fmt(y2)} − (${fmt(y1)})) / (${x2} − (${x1})) = ${fmt(y2 - y1)} / ${x2 - x1}.`,
          },
          { title: "Делим", body: `k = ${answer}.` },
        ],
        theory: "Для прямой y = kx + b коэффициент k равен отношению приращения y к приращению x: k = (y₂ − y₁)/(x₂ − x₁).",
        commonMistake: "Переставляют x и y в разности: нужно Δy делить на Δx, а не наоборот.",
      };
    },
  },
  {
    id: "graph-hyperbola-k",
    spec: 11,
    topicId: "functions",
    title: "График гиперболы: коэффициент",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const k = r.int(2, 8) * (r.bool() ? 1 : -1);
      const px = r.int(1, 4) * (r.bool() ? 1 : -1);
      const py = k / px;
      return {
        prompt: "На рисунке изображён график функции y = k/x, проходящий через отмеченную точку. Найдите значение k.",
        figure: gridFigure((x) => (Math.abs(x) < 0.18 ? null : k / x), {
          xMin: -8,
          xMax: 8,
          yMin: -8,
          yMax: 8,
          points: [{ x: px, y: py, label: `(${px}; ${fmt(py)})` }],
        }),
        answerType: "number",
        answer: String(k),
        answerFormat: "целое число со знаком",
        steps: [
          { title: "Точка принадлежит графику", body: `Её координаты (${px}; ${fmt(py)}) удовлетворяют формуле y = k/x.` },
          { title: "Выражаем k", body: `k = x · y = ${px} · ${fmt(py)} = ${k}.` },
        ],
        theory: "Гипербола y = k/x: коэффициент k = произведению координат любой точки графика.",
        commonMistake: "Делят y на x вместо умножения: из y = k/x следует k = xy.",
      };
    },
  },
  {
    id: "graph-match",
    spec: 11,
    topicId: "functions",
    title: "Установить соответствие «график — формула»",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const kl = r.int(1, 3) * (r.bool() ? 1 : -1);
      const bl = r.int(-2, 2);
      const ap = r.bool() ? 1 : -1;
      const bp = r.int(-2, 2);
      const kh = r.int(2, 4) * (r.bool() ? 1 : -1);
      const kinds = r.shuffle(["linear", "parabola", "hyperbola"] as const);
      const letters = ["А", "Б", "В"];
      const formulas = [
        { label: `y = ${kl === 1 ? "" : kl === -1 ? "−" : kl}x ${signed(bl)}`, kind: "linear" },
        { label: `y = ${ap === 1 ? "" : "−"}x² ${signed(bp)}`, kind: "parabola" },
        { label: `y = ${kh}/x`, kind: "hyperbola" },
      ];
      const figs = kinds.map((k) =>
        k === "linear"
          ? gridFigure((x) => kl * x + bl, { xMin: -4, xMax: 4, yMin: -4, yMax: 4, cell: 17, showNumbers: false })
          : k === "parabola"
            ? gridFigure((x) => ap * x * x + bp, { xMin: -4, xMax: 4, yMin: -4, yMax: 4, cell: 17, showNumbers: false })
            : gridFigure((x) => (Math.abs(x) < 0.25 ? null : kh / x), {
                xMin: -4,
                xMax: 4,
                yMin: -4,
                yMax: 4,
                cell: 17,
                showNumbers: false,
              }),
      );
      const answer = kinds.map((k) => formulas.findIndex((f) => f.kind === k) + 1).join("");
      return {
        prompt:
          "Установите соответствие между графиками функций и формулами, которые их задают. В ответ запишите последовательность цифр: сначала цифра для графика А, затем для Б, затем для В.",
        figure: wrapRow(
          figs.map((f, i) => `<div style="text-align:center"><div>${f}</div><b style="color:#0f172a">${letters[i]}</b></div>`),
        ),
        answerType: "text",
        answer,
        answerFormat: "три цифры подряд, например 231",
        steps: [
          { title: "Парабола", body: `График y = ax² + c — парабола. Это формула 2 (${formulas[1]!.label}).` },
          { title: "Гипербола", body: `Формула с делением на x — гипербола, формула 3 (${formulas[2]!.label}).` },
          { title: "Прямая", body: `Линейная функция — прямая, формула 1 (${formulas[0]!.label}).` },
          {
            title: "Собираем ответ",
            body: `А — ${kinds[0] === "linear" ? 1 : kinds[0] === "parabola" ? 2 : 3}, Б — ${
              kinds[1] === "linear" ? 1 : kinds[1] === "parabola" ? 2 : 3
            }, В — ${kinds[2] === "linear" ? 1 : kinds[2] === "parabola" ? 2 : 3} → ${answer}.`,
          },
        ],
        theory: "Прямая — y = kx + b; парабола — y = ax² + bx + c; гипербола — y = k/x.",
        commonMistake: "Путают ветви параболы: при a < 0 они направлены вниз.",
      };
    },
  },
  {
    id: "graph-parabola-value",
    spec: 11,
    topicId: "functions",
    title: "Значение функции по графику",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const a = r.pick([1, 2, -1, -2, 0.5]);
      const h = r.int(-3, 3);
      const c = r.int(-4, 4);
      const x1 = h + r.int(1, 3);
      const y1 = a * (x1 - h) * (x1 - h) + c;
      return {
        prompt: `На рисунке изображён график функции y = ${a === 1 ? "" : a === -1 ? "−" : fmt(a)}(x ${signed(-h)})² ${signed(
          c,
        )}. Найдите значение функции при x = ${x1}.`,
        figure: gridFigure((x) => a * (x - h) * (x - h) + c, { xMin: -8, xMax: 8, yMin: -6, yMax: 10 }),
        answerType: "number",
        answer: fmt(y1),
        answerFormat: "число",
        steps: [
          { title: "Подставляем x", body: `y = ${fmt(a)}·(${x1} ${signed(-h)})² ${signed(c)}.` },
          { title: "Считаем квадрат", body: `(${x1} ${signed(-h)})² = ${x1 - h}² = ${(x1 - h) * (x1 - h)}.` },
          { title: "Умножаем и прибавляем", body: `y = ${fmt(a * (x1 - h) * (x1 - h))} ${signed(c)} = ${fmt(y1)}.` },
        ],
        theory: "y = a(x − m)² + n — сдвинутая парабола, вершина в точке (m; n).",
        commonMistake: "Теряют знак при возведении в квадрат и при сдвиге.",
      };
    },
  },

  // ──────────────────── Уравнения, неравенства, системы ────────────────────
  {
    id: "eq-linear",
    spec: 9,
    topicId: "equations",
    title: "Линейное уравнение",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const x0 = r.int(-9, 9);
      const a = r.int(3, 9);
      const m = r.int(1, 9);
      const b = r.int(1, a - 1);
      const c = a * (x0 + m) - b * x0;
      return {
        prompt: `Решите уравнение ${a}(x ${signed(m)}) = ${b}x ${signed(c)}.`,
        answerType: "number",
        answer: String(x0),
        answerFormat: "целое число",
        steps: [
          { title: "Раскрываем скобки", body: `${a}x ${signed(a * m)} = ${b}x ${signed(c)}.` },
          { title: "Переносим слагаемые с x влево", body: `${a}x − ${b}x = ${c} ${signed(-a * m)}.` },
          { title: "Приводим подобные", body: `${a - b}x = ${c - a * m}.` },
          { title: "Делим", body: `x = ${c - a * m} : ${a - b} = ${x0}.` },
        ],
        theory: "Раскрываем скобки, переносим неизвестные в одну сторону, числа — в другую, делим на коэффициент.",
        commonMistake: "Забывают поменять знак слагаемого при переносе через знак «равно».",
      };
    },
  },
  {
    id: "eq-quad",
    spec: 13,
    topicId: "equations",
    title: "Квадратное уравнение",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const r1 = r.int(-9, 9);
      const r2 = retry(() => {
        const v = r.int(-9, 9);
        return v === r1 ? null : v;
      }, () => (r1 === 9 ? -9 : 9));
      const p = -(r1 + r2);
      const q = r1 * r2;
      const bigger = r.bool();
      const eq = `x² ${p !== 0 ? signed(p) + "x " : ""}${q !== 0 ? signed(q) + " " : ""}= 0`;
      return {
        prompt: `Решите уравнение ${eq}. В ответ запишите ${bigger ? "больший" : "меньший"} корень.`,
        answerType: "number",
        answer: String(bigger ? Math.max(r1, r2) : Math.min(r1, r2)),
        answerFormat: "целое число",
        steps: [
          { title: "Вспоминаем теорему Виета", body: `Для x² + px + q = 0: x₁ + x₂ = −p = ${r1 + r2}, x₁ · x₂ = q = ${q}.` },
          { title: "Подбираем корни", body: `Подходят числа ${r1} и ${r2}: сумма ${r1 + r2}, произведение ${q}.` },
          { title: "Проверка через дискриминант", body: `D = ${p}² − 4·${q} = ${p * p - 4 * q}; √D = ${Math.sqrt(p * p - 4 * q)}.` },
          { title: "Выбираем корень", body: `x = ${bigger ? Math.max(r1, r2) : Math.min(r1, r2)}.` },
        ],
        theory: "x² + px + q = 0 ⇔ корни по Виета: сумма = −p, произведение = q. Или D = p² − 4q.",
        commonMistake: "По Виета сумма корней равна −p, а не p; и произведение равно q, а не −q.",
      };
    },
  },
  {
    id: "eq-frac-prop",
    spec: 13,
    topicId: "equations",
    title: "Уравнение с дробями (пропорция)",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const res = retry((): { a: number; b: number; m: number; n: number; x: number } | null => {
        const a = r.int(2, 9);
        const b = r.int(2, 9);
        if (a === b) return null;
        const m = r.int(1, 9);
        const n = r.int(1, 9);
        const num = b * m - a * n;
        const den = a - b;
        if (num % den !== 0) return null;
        const x = num / den;
        if (x < 1 || x > 30 || x + m === 0 || x + n === 0) return null;
        return { a, b, m, n, x };
      }, () => ({ a: 3, b: 5, m: 2, n: 4, x: 11 }));
      const { a, b, m, n, x } = res;
      return {
        prompt: `Решите уравнение ${a}/(x ${signed(m)}) = ${b}/(x ${signed(n)}).`,
        answerType: "number",
        answer: String(x),
        answerFormat: "целое число",
        steps: [
          { title: "Основное свойство пропорции", body: `${a}(x ${signed(n)}) = ${b}(x ${signed(m)}).` },
          { title: "Раскрываем скобки", body: `${a}x ${signed(a * n)} = ${b}x ${signed(b * m)}.` },
          { title: "Переносим", body: `${a}x − ${b}x = ${b * m} ${signed(-a * n)} → ${a - b}x = ${b * m - a * n}.` },
          { title: "Делим", body: `x = ${b * m - a * n} : ${a - b} = ${x}.` },
        ],
        theory: "a/b = c/d ⇔ ad = bc (перекрёстное умножение). После этого — обычное линейное уравнение.",
        commonMistake: "Умножают «по прямой» (a·b = c·d) вместо перекрёстного умножения.",
      };
    },
  },
  {
    id: "eq-system",
    spec: 13,
    topicId: "equations",
    title: "Система линейных уравнений",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const x0 = r.int(-6, 6);
      const y0 = r.int(-6, 6);
      const a = r.int(2, 5);
      const b = r.int(1, 4);
      const c = retry(() => {
        const v = r.int(2, 6);
        return v === a ? null : v;
      }, () => (a === 5 ? 3 : 5));
      const d = retry(() => {
        const v = r.int(-5, 5);
        return v === 0 ? null : v;
      }, () => 3);
      const e = a * x0 + b * y0;
      const f = c * x0 + d * y0;
      const plusCoef = (v: number, name: string) =>
        v === 1 ? ` + ${name}` : v === -1 ? ` − ${name}` : ` ${signed(v)}${name}`;
      return {
        prompt: `Решите систему уравнений { ${a}x${plusCoef(b, "y")} = ${e}; ${c}x${plusCoef(d, "y")} = ${f} }. В ответ запишите значение x.`,
        answerType: "number",
        answer: String(x0),
        answerFormat: "целое число",
        steps: [
          { title: "Домножим первое уравнение", body: `Умножим первое уравнение на ${d}: ${a * d}x ${signed(b * d)}y = ${e * d}.` },
          { title: "Исключаем y", body: `Умножим второе уравнение на ${-b}: ${-b * c}x ${signed(-b * d)}y = ${-b * f}.` },
          { title: "Складываем", body: `${a * d - b * c}x = ${e * d - b * f} → x = ${x0}.` },
          { title: "Проверяем", body: `Подставив x = ${x0} в первое уравнение, находим y = ${y0}.` },
        ],
        theory: "Метод алгебраического сложения: домножаем уравнения так, чтобы один из коэффициентов стал противоположным.",
        commonMistake: "При домножении забывают умножить правую часть уравнения.",
      };
    },
  },
  {
    id: "ineq-linear",
    spec: 13,
    topicId: "equations",
    title: "Линейное неравенство",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const a = r.int(2, 9) * (r.bool() ? 1 : -1);
      const b = r.int(-12, 12);
      const s = r.int(-8, 8);
      const c = a * s + b;
      const strict = r.bool();
      const correct =
        a > 0
          ? strict
            ? `(${s}; +∞)`
            : `(−∞; ${s}]`
          : strict
            ? `(−∞; ${s})`
            : `[${s}; +∞)`;
      const wrong1 =
        a > 0 ? (strict ? `[${s}; +∞)` : `(${s}; +∞)`) : strict ? `[${s}; +∞)` : `(${s}; +∞)`;
      const wrong2 = a > 0 ? (strict ? `(−∞; ${s})` : `(−∞; ${s})`) : `(${s}; +∞)`;
      const wrong3 = `(${s + 1}; +∞)`;
      const options = r.shuffle(Array.from(new Set([correct, wrong1, wrong2, wrong3])));
      const rel = strict ? ">" : "≤";
      return {
        prompt: `Укажите решение неравенства ${a}x ${signed(b)} ${rel} ${c}.`,
        answerType: "choice",
        answer: String(options.indexOf(correct) + 1),
        options,
        answerFormat: "номер выбранного варианта",
        steps: [
          { title: "Переносим число", body: `${a}x ${rel} ${c} ${signed(-b)}.` },
          {
            title: "Делим на коэффициент",
            body:
              a > 0
                ? `Делим обе части на ${a} — знак не меняется: x ${rel} ${c - b > 0 ? "" : ""}${c - b}.`
                : `Делим обе части на ${a} — знак неравенства меняется на противоположный: x ${strict ? "<" : "≥"} ${c - b}.`,
          },
          { title: "Записываем промежуток", body: `Ответ: ${correct}.` },
        ],
        theory: "При делении (умножении) обеих частей неравенства на отрицательное число знак неравенства меняется.",
        commonMistake: "Не меняют знак неравенства при делении на отрицательное число.",
      };
    },
  },

  // ──────────────────── Алгебраические выражения ────────────────────
  {
    id: "expr-identity",
    spec: 7,
    topicId: "algebra-expr",
    title: "Упростить выражение и найти его значение",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const m = r.int(3, 12);
      const n = r.int(1, 12);
      const c = 2 * m + n;
      const q = r.pick([2, 4, 5, 10]);
      const p = r.int(1, 9);
      const x = (p / q) * (r.bool() ? 1 : -1);
      const value = m * m - c * x;
      return {
        prompt: `Найдите значение выражения (x − ${m})² − x(x ${signed(n)}) при x = ${fmt(x)}.`,
        answerType: "number",
        answer: fmt(value, 2),
        answerFormat: "число, при необходимости с запятой",
        steps: [
          { title: "Раскрываем квадрат", body: `(x − ${m})² = x² − ${2 * m}x + ${m * m}.` },
          { title: "Раскрываем вторую скобку", body: `x(x ${signed(n)}) = x² ${signed(n)}x.` },
          { title: "Приводим подобные", body: `x² сокращается: ${m * m} − ${c}x.` },
          { title: "Подставляем", body: `${m * m} − ${c} · ${fmt(x)} = ${fmt(value)}.` },
        ],
        theory: "(a − b)² = a² − 2ab + b². После раскрытия скобок квадраты часто сокращаются.",
        commonMistake: "Пишут (a − b)² = a² − b² — это неверно, теряется удвоенное произведение.",
      };
    },
  },
  {
    id: "expr-cancel",
    spec: 7,
    topicId: "algebra-expr",
    title: "Сокращение дроби с разностью квадратов",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const a = r.int(4, 20);
      const b = r.int(2, a - 1);
      return {
        prompt: `Найдите значение выражения (x² − y²)/(x − y) при x = ${a}, y = ${b}.`,
        answerType: "number",
        answer: String(a + b),
        answerFormat: "целое число",
        steps: [
          { title: "Раскладываем числитель", body: `x² − y² = (x − y)(x + y).` },
          { title: "Сокращаем", body: `(x − y)(x + y)/(x − y) = x + y.` },
          { title: "Подставляем", body: `${a} + ${b} = ${a + b}.` },
        ],
        theory: "a² − b² = (a − b)(a + b) — формула разности квадратов.",
        commonMistake: "Сокращают (x² − y²)/(x − y) до x − y вместо x + y.",
      };
    },
  },

  // ─────────────────────────── Текстовые задачи ───────────────────────────
  {
    id: "text-percent",
    spec: 10,
    topicId: "text",
    title: "Задача на проценты",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const s = r.int(20, 80) * 100;
      const p = r.pick([10, 15, 20, 25, 30]);
      const q = r.pick([10, 15, 20, 25]);
      const value = Math.round(s * (1 + p / 100) * (1 - q / 100));
      return {
        prompt: `Поступивший в продажу электрический чайник стоил ${s} р. Через месяц цена на него повысилась на ${p}%, а ещё через месяц снизилась на ${q}%. Сколько рублей стал стоить чайник через два месяца?`,
        answerType: "number",
        answer: String(value),
        answerFormat: "целое число",
        steps: [
          {
            title: "Цена после повышения",
            body: `${s} · (1 + ${p}/100) = ${s} · ${fmt(1 + p / 100)} = ${fmt(s * (1 + p / 100))} р.`,
          },
          {
            title: "Цена после снижения",
            body: `${fmt(s * (1 + p / 100))} · (1 − ${q}/100) = ${fmt(s * (1 + p / 100))} · ${fmt(1 - q / 100)} = ${value} р.`,
          },
          { title: "Ответ", body: `${value} р.` },
        ],
        theory: "Увеличение на p% — умножаем на (1 + p/100); уменьшение на q% — умножаем на (1 − q/100).",
        commonMistake: "Считают, что «+p%, а потом −q%» возвращает исходную цену — это не так.",
      };
    },
  },
  {
    id: "text-motion",
    spec: 10,
    topicId: "text",
    title: "Задача на движение навстречу",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const v1 = r.int(45, 80);
      const v2 = r.int(45, 80);
      const t = r.int(2, 5);
      const s = (v1 + v2) * t;
      return {
        prompt: `Из двух городов, расстояние между которыми ${s} км, одновременно навстречу друг другу выехали два автомобиля. Один из них двигался со скоростью ${v1} км/ч и встретил второй автомобиль через ${t} ч. С какой скоростью (в км/ч) ехал второй автомобиль?`,
        answerType: "number",
        answer: String(v2),
        answerFormat: "целое число",
        steps: [
          { title: "Скорость сближения", body: `Оба вместе проезжают за час весь путь за ${t} ч, значит за час они сближаются на ${s}/${t} = ${s / t} км.` },
          { title: "Скорость второго", body: `${s / t} − ${v1} = ${v2} км/ч.` },
          { title: "Проверка", body: `(${v1} + ${v2}) · ${t} = ${s} км — совпадает с расстоянием между городами.` },
        ],
        theory: "При встречном движении скорости складываются: v₁ + v₂ = S/t.",
        commonMistake: "Вычитают скорости, как при движении в одном направлении.",
      };
    },
  },
  {
    id: "text-work",
    spec: 21,
    topicId: "text",
    title: "Задача на совместную работу",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const res = retry((): { a: number; T: number } | null => {
        const a = r.int(6, 20);
        const T = r.int(2, a - 2);
        const num = a * T;
        const den = a - T;
        if (num % den !== 0) return null;
        const b = num / den;
        if (b <= T || b > 40) return null;
        return { a, T };
      }, () => ({ a: 12, T: 4 }));
      const { a, T } = res;
      const b = (a * T) / (a - T);
      return {
        prompt: `Один рабочий может выполнить заказ за ${a} ч, а вместе со вторым рабочим — за ${T} ч. За сколько часов выполнит этот же заказ второй рабочий, работая один?`,
        answerType: "number",
        answer: fmt(b),
        answerFormat: "целое число",
        steps: [
          { title: "Производительности складываются", body: `Вся работа = 1. Первый: 1/${a} работы в час.` },
          { title: "Совместная производительность", body: `1/${T} = 1/${a} + 1/x.` },
          { title: "Выражаем", body: `1/x = 1/${T} − 1/${a} = ${fmt(1 / T - 1 / a)} → x = ${fmt(b)} ч.` },
          { title: "Проверка", body: `1/${a} + 1/${fmt(b)} = ${fmt(1 / a + 1 / b)} = 1/${T}.` },
        ],
        theory: "Работу принимают за 1, складывают производительности: 1/T = 1/a + 1/b.",
        commonMistake: "Складывают или вычитают время вместо производительности.",
      };
    },
  },

  // ────────────────────── Вероятность и статистика ──────────────────────
  {
    id: "prob-basic",
    spec: 10,
    topicId: "prob-stat",
    title: "Классическая вероятность",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const total = r.pick([10, 20, 25, 40, 50]);
      const f = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75]);
      const k = Math.round(total * f);
      const rest = total - k;
      const g1 = r.int(1, Math.max(1, rest - 1));
      const g2 = r.int(0, Math.max(0, rest - g1));
      const g3 = rest - g1 - g2;
      return {
        prompt: `В фирме такси в наличии ${total} легковых машин: ${g1} из них чёрные, ${g2} жёлтые, ${g3} белые, остальные — зелёные. По вызову выехала одна из машин, случайно оказавшаяся ближе всего к заказчику. Найдите вероятность того, что к нему приедет зелёное такси.`,
        answerType: "number",
        answer: fmt(k / total, 2),
        answerFormat: "десятичная дробь, например 0,3",
        steps: [
          { title: "Считаем зелёные машины", body: `Зелёных: ${total} − ${g1} − ${g2} − ${g3} = ${k}.` },
          { title: "Вероятность", body: `P = ${k}/${total} = ${fmt(k / total, 2)}.` },
        ],
        theory: "P = m/n, где m — число благоприятных исходов, n — общее число равновозможных исходов.",
        commonMistake: "Забывают вычесть «остальные» машины из общего количества.",
      };
    },
  },
  {
    id: "stat-set",
    spec: 10,
    topicId: "prob-stat",
    title: "Статистика: среднее, медиана, размах",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const n = r.pick([5, 7]);
      const nums: number[] = [];
      for (let i = 0; i < n - 1; i++) nums.push(r.int(2, 60));
      const sumWanted = r.int(n * 15, n * 45);
      const last = sumWanted - nums.reduce((x, y) => x + y, 0);
      nums.push(last >= 1 && last <= 99 ? last : 12);
      const sorted = nums.slice().sort((a, b) => a - b);
      const mean = sorted.reduce((x, y) => x + y, 0) / sorted.length;
      const median = sorted[(sorted.length - 1) / 2];
      const range = sorted[sorted.length - 1]! - sorted[0]!;
      const ask = r.pick(["mean", "median", "range"]);
      const answer = ask === "mean" ? fmt(mean, 2) : ask === "median" ? String(median) : String(range);
      return {
        prompt: `Дан ряд чисел: ${nums.join(", ")}. Найдите ${
          ask === "mean" ? "среднее арифметическое" : ask === "median" ? "медиану" : "размах"
        } этого ряда.`,
        answerType: "number",
        answer,
        answerFormat: "число",
        steps: [
          { title: "Упорядочим ряд", body: sorted.join(", ") + "." },
          ask === "mean"
            ? { title: "Среднее арифметическое", body: `(${sorted.join(" + ")})/${sorted.length} = ${fmt(mean, 2)}.` }
            : ask === "median"
              ? { title: "Медиана", body: `В середине упорядоченного ряда стоит число ${median}.` }
              : {
                  title: "Размах",
                  body: `Наибольшее ${sorted[sorted.length - 1]} − наименьшее ${sorted[0]} = ${range}.`,
                },
        ],
        theory:
          "Среднее — сумма, делённая на количество. Медиана — средний элемент упорядоченного ряда. Размах — разность наибольшего и наименьшего.",
        commonMistake: "Ищут медиану в неупорядоченном ряду.",
      };
    },
  },
  {
    id: "formula-taxi",
    spec: 14,
    topicId: "formulas",
    title: "Вычисление по формуле",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const base = r.int(2, 8) * 50;
      const rate = r.int(10, 16);
      const free = r.int(3, 5);
      const t = free + r.int(2, 15);
      const value = base + rate * (t - free);
      return {
        prompt: `Стоимость поездки на такси (в рублях) рассчитывается по формуле C = ${base} + ${rate}·(t − ${free}), где t — длительность поездки в минутах. Пользуясь этой формулой, рассчитайте стоимость ${t}-минутной поездки.`,
        answerType: "number",
        answer: String(value),
        answerFormat: "целое число",
        steps: [
          { title: "Подставляем t", body: `C = ${base} + ${rate}·(${t} − ${free}).` },
          { title: "Считаем скобку", body: `${t} − ${free} = ${t - free}.` },
          { title: "Умножаем и складываем", body: `C = ${base} + ${rate * (t - free)} = ${value} р.` },
        ],
        theory: "В практических заданиях важно аккуратно подставить значение переменной в формулу и соблюдать порядок действий.",
        commonMistake: "Забывают, что в скобке стоит (t − бесплатное время), и умножают на всё t.",
      };
    },
  },

  // ──────────────────────── Часть 2: алгебра ────────────────────────
  {
    id: "p2-cancel-frac",
    spec: 20,
    topicId: "part2-algebra",
    title: "Сократить дробь (задание 20)",
    difficulty: 3,
    part: 2,
    generate: (r) => {
      const p = r.int(2, 9);
      const q = retry(() => {
        const v = r.int(2, 9);
        return v === p ? null : v;
      }, () => (p === 9 ? 3 : 9));
      const x0 = r.int(2, 12) + Math.max(p, q);
      const value = (x0 - p) / (x0 + q);
      return {
        prompt: `Сократите дробь (x² ${signed(-p * p)}) / (x² ${signed(p + q)}x ${signed(p * q)}) и найдите её значение при x = ${x0}.`,
        note: "Задание с развёрнутым ответом: в тетради нужно записать полное решение. Здесь для самопроверки введите полученное число.",
        answerType: "number",
        answer: fmt(value, 2),
        answerFormat: "число (дробь или десятичная)",
        steps: [
          { title: "Числитель — разность квадратов", body: `x² − ${p * p} = (x − ${p})(x + ${p}).` },
          { title: "Знаменатель — квадратный трёхчлен", body: `x² ${signed(p + q)}x ${signed(p * q)} = (x + ${p})(x + ${q}).` },
          { title: "Сокращаем", body: `Дробь равна (x − ${p})/(x + ${q}) при x ≠ −${p}.` },
          { title: "Подставляем", body: `(${x0} − ${p})/(${x0} + ${q}) = ${x0 - p}/${x0 + q} = ${fmt(value, 2)}.` },
        ],
        theory: "Разность квадратов a² − b² = (a − b)(a + b); трёхчлен x² + (p+q)x + pq = (x + p)(x + q).",
        commonMistake: "Сокращают (x + p) полностью и забывают вычислить значение при заданном x.",
      };
    },
  },
  {
    id: "p2-biquad",
    spec: 20,
    topicId: "part2-algebra",
    title: "Уравнение, сводящееся к квадратному",
    difficulty: 3,
    part: 2,
    generate: (r) => {
      const u = r.int(2, 7);
      const v = retry(() => {
        const t = r.int(2, 7);
        return t === u ? null : t;
      }, () => (u === 7 ? 3 : 7));
      const b = u * u + v * v;
      const c = u * u * v * v;
      const biggest = Math.max(u, v);
      return {
        prompt: `Решите уравнение x⁴ − ${b}x² + ${c} = 0. В ответ запишите наибольший корень.`,
        note: "В тетради оформите полное решение (замена t = x²). Для самопроверки введите наибольший корень.",
        answerType: "number",
        answer: String(biggest),
        answerFormat: "целое число",
        steps: [
          { title: "Замена", body: `Пусть t = x², t ≥ 0. Тогда t² − ${b}t + ${c} = 0.` },
          { title: "Корни квадратного уравнения", body: `По теореме Виета t₁ = ${u * u}, t₂ = ${v * v} (сумма ${b}, произведение ${c}).` },
          { title: "Возвращаемся к x", body: `x² = ${u * u} → x = ±${u}; x² = ${v * v} → x = ±${v}.` },
          { title: "Выбираем наибольший", body: `Наибольший корень ${biggest}.` },
        ],
        theory: "Биквадратное уравнение решается заменой t = x², t ≥ 0, затем обратной заменой.",
        commonMistake: "Забывают условие t ≥ 0 и оставляют отрицательные корни для t.",
      };
    },
  },
  {
    id: "p2-motion",
    spec: 22,
    topicId: "part2-algebra",
    title: "Задача на движение (задание 22)",
    difficulty: 3,
    part: 2,
    generate: (r) => {
      const d = r.int(1, 3);
      const v = r.int(10, 20);
      const s = v * (v + d);
      const answer = v + d;
      return {
        prompt: `Два велосипедиста одновременно отправились в ${s}-километровый пробег. Первый ехал со скоростью, на ${d} км/ч большей, чем скорость второго, и прибыл к финишу на ${d} ч раньше второго. Найдите скорость велосипедиста, пришедшего к финишу первым. Ответ дайте в км/ч.`,
        note: "Задание 22 с развёрнутым ответом: составьте таблицу «скорость — время — путь» и квадратное уравнение. Для самопроверки введите полученное число.",
        answerType: "number",
        answer: String(answer),
        answerFormat: "целое число",
        steps: [
          { title: "Пусть x км/ч — скорость первого", body: `Тогда скорость второго (x − ${d}) км/ч, и на путь ${s} км он тратит на ${d} ч больше.` },
          {
            title: "Составляем уравнение",
            body: `${s}/(x − ${d}) − ${s}/x = ${d}.`,
          },
          {
            title: "Приводим к квадратному уравнению",
            body: `${s}·${d}/(x(x − ${d})) = ${d} → после деления на ${d}: x² − ${d}x − ${s} = 0.`,
          },
          {
            title: "Дискриминант",
            body: `D = ${d}² + 4·${s} = ${d * d + 4 * s} = ${2 * v + d}², значит √D = ${2 * v + d}.`,
          },
          {
            title: "Корень по смыслу задачи",
            body: `x = (${d} + ${2 * v + d}) : 2 = ${answer} (второй корень отрицательный — не подходит).`,
          },
          {
            title: "Проверка",
            body: `Второй тратит ${s}/${v} = ${s / v} ч, первый ${s}/${answer} = ${s / answer} ч — разница ${d} ч.`,
          },
        ],
        theory: "Ключ к задаче: разность времён равна заданной величине, S/(v − d) − S/v = t.",
        commonMistake: "Приравнивают разность скоростей к разности времён и получают линейное уравнение вместо квадратного.",
      };
    },
  },
  {
    id: "p2-text-work",
    spec: 21,
    topicId: "part2-algebra",
    title: "Текстовая задача (задание 21)",
    difficulty: 3,
    part: 2,
    generate: (r) => {
      const x = r.int(1, 5);
      const w = r.int(1, 6);
      const a = r.int(5, 25);
      const t = x * w;
      const v = w * a * (a + x);
      return {
        prompt: `Первая труба пропускает на ${x} л воды в минуту меньше, чем вторая. Сколько литров воды в минуту пропускает первая труба, если резервуар объёмом ${v} л она заполняет на ${t} мин дольше, чем вторая труба?`,
        note: "Задание 21 с развёрнутым ответом: полное решение — таблица «производительность / объём / время» и уравнение.",
        answerType: "number",
        answer: String(a),
        answerFormat: "целое число",
        steps: [
          { title: "Пусть x л/мин — первая труба", body: `Тогда вторая пропускает (x + ${x}) л/мин.` },
          {
            title: "Составляем уравнение",
            body: `${v}/x − ${v}/(x + ${x}) = ${t}, так как первая труба работает дольше.`,
          },
          {
            title: "Приводим к квадратному уравнению",
            body: `${v * x}/(x(x + ${x})) = ${t} → ${t}x² ${signed(t * x - v * x)}x ${signed(-v * x)} = 0 (после упрощения).`,
          },
          { title: "Решаем", body: `Подходит положительный корень x = ${a} (л/мин).` },
          { title: "Проверка", body: `${v}/${a} = ${w * (a + x)} мин; ${v}/${a + x} = ${w * a} мин; разница ${w * (a + x) - w * a}·... = ${t} мин.` },
        ],
        theory: "Ключевое уравнение: V/a − V/(a+x) = t, где a — производительность первой трубы.",
        commonMistake: "Приравнивают время вместо разности времён и теряют второе условие задачи.",
      };
    },
  },
];
