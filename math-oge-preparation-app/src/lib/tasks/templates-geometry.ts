// Шаблоны геометрических заданий ОГЭ (часть 1: 15–19, часть 2: 23–25).

import { Rng, fmt, signed, type TaskTemplate } from "./core";
import { circleFigure, gridFigure, trapezoidFigure, triangleFigure } from "./figures";

const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [9, 12, 15],
  [7, 24, 25],
  [12, 16, 20],
  [10, 24, 26],
];

interface Statement {
  text: string;
  truth: boolean;
  why: string;
}

const STATEMENTS: Statement[] = [
  { text: "Вертикальные углы равны", truth: true, why: "Вертикальные углы образуются при пересечении двух прямых и всегда равны." },
  { text: "Сумма смежных углов равна 180°", truth: true, why: "Смежные углы вместе образуют развёрнутый угол в 180°." },
  { text: "Все диаметры окружности равны между собой", truth: true, why: "Диаметр равен 2R, а радиус у одной окружности один." },
  { text: "Касательная к окружности перпендикулярна радиусу, проведённому в точку касания", truth: true, why: "Это свойство касательной." },
  { text: "Вписанный угол, опирающийся на диаметр, прямой", truth: true, why: "Он равен половине развёрнутого центрального угла, то есть 90°." },
  { text: "Внешний угол треугольника равен сумме двух углов, не смежных с ним", truth: true, why: "Следствие теоремы о сумме углов треугольника." },
  { text: "Треугольник со сторонами 3, 4, 5 является прямоугольным", truth: true, why: "3² + 4² = 5² — выполняется теорема Пифагора." },
  { text: "В любом тупоугольном треугольнике два острых угла", truth: true, why: "Сумма углов 180°, один тупой — остальные два обязательно острые." },
  { text: "Любые два равносторонних треугольника подобны", truth: true, why: "Все углы по 60°, значит треугольники подобны по трём углам." },
  { text: "Диагонали ромба равны", truth: false, why: "Диагонали ромба взаимно перпендикулярны и делятся пополам, но равны они только у квадрата." },
  { text: "Диагонали прямоугольника взаимно перпендикулярны", truth: false, why: "Диагонали прямоугольника равны, но перпендикулярны они только у квадрата." },
  { text: "Сумма углов выпуклого четырёхугольника равна 180°", truth: false, why: "Сумма углов четырёхугольника равна 360°." },
  { text: "Площадь прямоугольного треугольника равна произведению его катетов", truth: false, why: "Площадь равна половине произведения катетов." },
  { text: "Средняя линия трапеции равна полуразности её оснований", truth: false, why: "Средняя линия равна полусумме оснований." },
  { text: "Площадь трапеции равна произведению суммы оснований на высоту", truth: false, why: "Нужно ещё разделить на 2: S = (a + b)/2 · h." },
  { text: "Все хорды одной окружности равны между собой", truth: false, why: "Хорды различны; равны только диаметры." },
  { text: "Если три угла одного треугольника равны трём углам другого, то треугольники равны", truth: false, why: "По трём углам треугольники подобны, а не обязательно равны." },
  { text: "Если угол острый, то смежный с ним угол также является острым", truth: false, why: "Смежный угол будет тупым, так как в сумме они дают 180°." },
  { text: "Любые два равнобедренных треугольника подобны", truth: false, why: "Подобие требует равных углов, а углы при вершине могут быть разными." },
  { text: "Диагонали любого параллелограмма являются биссектрисами его углов", truth: false, why: "Это верно только для ромба." },
];

type NumberedStatement = Statement & { number: number };

const pickStatements = (r: Rng): NumberedStatement[] => {
  const trueOnes = r.shuffle(STATEMENTS.filter((s) => s.truth));
  const falseOnes = r.shuffle(STATEMENTS.filter((s) => !s.truth));
  const needTrue = r.pick([1, 2, 2, 3]);
  const chosen = [...trueOnes.slice(0, needTrue), ...falseOnes.slice(0, 3 - needTrue)];
  const withNumbers = r
    .shuffle(chosen)
    .map((s, i) => ({ ...s, number: i + 1 }));
  return withNumbers;
};

export const GEOMETRY_TEMPLATES: TaskTemplate[] = [
  {
    id: "geo-tri-angles",
    spec: 15,
    topicId: "geo-angles",
    title: "Сумма углов треугольника",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const a = r.int(20, 85);
      const b = r.int(20, 180 - a - 20);
      const c = 180 - a - b;
      return {
        prompt: `В треугольнике два угла равны ${a}° и ${b}°. Найдите третий угол треугольника. Ответ дайте в градусах.`,
        answerType: "number",
        answer: String(c),
        answerFormat: "целое число градусов",
        steps: [
          { title: "Теорема о сумме углов", body: "Сумма углов треугольника равна 180°." },
          { title: "Вычитаем известные углы", body: `180° − ${a}° − ${b}° = ${c}°.` },
        ],
        theory: "∠A + ∠B + ∠C = 180° в любом треугольнике.",
        commonMistake: "Прибавляют углы вместо вычитания из 180°.",
      };
    },
  },
  {
    id: "geo-exterior",
    spec: 15,
    topicId: "geo-angles",
    title: "Внешний угол треугольника",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const c = r.int(20, 80);
      const ext = c + r.int(20, 80);
      const b = ext - c;
      return {
        prompt: `В треугольнике ABC угол C равен ${c}°, внешний угол при вершине A равен ${ext}°. Найдите угол B. Ответ дайте в градусах.`,
        figure: triangleFigure(
          [
            { x: 50, y: 190, label: "A" },
            { x: 300, y: 190, label: "B" },
            { x: 120, y: 60, label: "C" },
          ],
          [{ text: `${c}°`, x: 128, y: 100 }],
        ),
        answerType: "number",
        answer: String(b),
        answerFormat: "целое число градусов",
        steps: [
          { title: "Свойство внешнего угла", body: `Внешний угол при вершине A равен сумме двух углов, не смежных с ним: ∠B + ∠C = ${ext}°.` },
          { title: "Ответ", body: `∠B = ${ext}° − ${c}° = ${b}°.` },
        ],
        theory: "Внешний угол треугольника равен сумме двух углов, не смежных с ним.",
        commonMistake: "Вычитают внешний угол из 180° и получают смежный угол вместо ∠B.",
      };
    },
  },
  {
    id: "geo-isosceles",
    spec: 15,
    topicId: "geo-angles",
    title: "Углы равнобедренного треугольника",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const atBase = r.bool();
      if (atBase) {
        const a = r.int(25, 75);
        return {
          prompt: `В равнобедренном треугольнике ABC с основанием AC угол при основании равен ${a}°. Найдите угол при вершине B. Ответ дайте в градусах.`,
          answerType: "number",
          answer: String(180 - 2 * a),
          answerFormat: "целое число градусов",
          steps: [
            { title: "Углы при основании равны", body: `Оба угла при основании по ${a}°, значит вместе ${2 * a}°.` },
            { title: "Находим угол B", body: `∠B = 180° − ${2 * a}° = ${180 - 2 * a}°.` },
          ],
          theory: "В равнобедренном треугольнике углы при основании равны.",
          commonMistake: "Вычитают только один угол при основании вместо двух.",
        };
      }
      const beta = r.int(10, 40) * 2;
      return {
        prompt: `В равнобедренном треугольнике ABC с основанием AC угол при вершине B равен ${beta}°. Найдите угол при основании. Ответ дайте в градусах.`,
        answerType: "number",
        answer: String((180 - beta) / 2),
        answerFormat: "целое число градусов",
        steps: [
          { title: "Сумма углов при основании", body: `180° − ${beta}° = ${180 - beta}° — это два равных угла.` },
          { title: "Делим пополам", body: `(180° − ${beta}°) : 2 = ${(180 - beta) / 2}°.` },
        ],
        theory: "Углы при основании равнобедренного треугольника равны, значит (180 − ∠B)/2.",
        commonMistake: "Забывают делить на 2.",
      };
    },
  },
  {
    id: "geo-pythagoras",
    spec: 17,
    topicId: "geo-area",
    title: "Теорема Пифагора",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const [a, b, c] = r.pick(TRIPLES);
      const askHypotenuse = r.bool();
      const scale = Math.min(230 / a, 150 / b);
      const fig = triangleFigure(
        [
          { x: 40, y: 40, label: "C" },
          { x: 40 + a * scale, y: 40, label: "B" },
          { x: 40, y: 40 + b * scale, label: "A" },
        ],
        [],
        { at: { x: 40, y: 40 }, dx: 1, dy: 1 },
      );
      if (askHypotenuse) {
        return {
          prompt: `Катеты прямоугольного треугольника равны ${a} и ${b}. Найдите гипотенузу.`,
          figure: fig,
          answerType: "number",
          answer: String(c),
          answerFormat: "целое число",
          steps: [
            { title: "Теорема Пифагора", body: `c² = a² + b² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}.` },
            { title: "Извлекаем корень", body: `c = √${c * c} = ${c}.` },
          ],
          theory: "В прямоугольном треугольнике квадрат гипотенузы равен сумме квадратов катетов.",
          commonMistake: "Складывают длины катетов — гипотенуза всегда меньше суммы катетов, но больше каждого из них.",
        };
      }
      return {
        prompt: `Гипотенуза прямоугольного треугольника равна ${c}, один из катетов равен ${b}. Найдите второй катет.`,
        figure: fig,
        answerType: "number",
        answer: String(a),
        answerFormat: "целое число",
        steps: [
          { title: "Теорема Пифагора", body: `a² = c² − b² = ${c}² − ${b}² = ${c * c} − ${b * b} = ${a * a}.` },
          { title: "Извлекаем корень", body: `a = √${a * a} = ${a}.` },
        ],
        theory: "a² = c² − b²: из квадрата гипотенузы вычитаем квадрат известного катета.",
        commonMistake: "Пишут a² = b² − c², из меньшего вычитают большее.",
      };
    },
  },
  {
    id: "geo-similar",
    spec: 17,
    topicId: "geo-area",
    title: "Подобные треугольники",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const k = r.pick([2, 3, 0.5]);
      const ab = r.int(4, 12);
      const bc = r.int(4, 12);
      if (k > 1) {
        return {
          prompt: `Треугольники ABC и A₁B₁C₁ подобны, коэффициент подобия равен ${k}. Известно, что AB = ${ab}, BC = ${bc}. Найдите A₁B₁ и B₁C₁ и запишите в ответ их сумму.`,
          answerType: "number",
          answer: String((ab + bc) * k),
          answerFormat: "целое число",
          steps: [
            { title: "Что такое коэффициент подобия", body: `Стороны большего треугольника в ${k} раза больше соответствующих сторон меньшего.` },
            { title: "Считаем", body: `A₁B₁ = ${ab} · ${k} = ${ab * k}; B₁C₁ = ${bc} · ${k} = ${bc * k}.` },
            { title: "Сумма", body: `${ab * k} + ${bc * k} = ${(ab + bc) * k}.` },
          ],
          theory: "Подобные треугольники: соответствующие стороны пропорциональны, k = A₁B₁/AB.",
          commonMistake: "Делят вместо умножения при переходе к большему треугольнику.",
        };
      }
      return {
        prompt: `Треугольники ABC и A₁B₁C₁ подобны, коэффициент подобия равен 0,5. Известно, что A₁B₁ = ${ab * 2}, B₁C₁ = ${bc * 2}. Найдите AB и BC и запишите в ответ их сумму.`,
        answerType: "number",
        answer: String(ab + bc),
        answerFormat: "целое число",
        steps: [
          { title: "Переход к меньшему треугольнику", body: `Стороны меньшего в 2 раза меньше: AB = ${ab * 2} : 2 = ${ab}.` },
          { title: "Вторая сторона", body: `BC = ${bc * 2} : 2 = ${bc}.` },
          { title: "Сумма", body: `${ab} + ${bc} = ${ab + bc}.` },
        ],
        theory: "При k < 1 стороны искомого треугольника меньше в 1/k раз.",
        commonMistake: "Умножают стороны на 2 вместо деления.",
      };
    },
  },
  {
    id: "geo-area-triangle",
    spec: 17,
    topicId: "geo-area",
    title: "Площадь треугольника",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const a = r.int(4, 24);
      const h = r.int(3, 20);
      const s = (a * h) / 2;
      return {
        prompt: `Сторона треугольника равна ${a}, а высота, проведённая к этой стороне, равна ${h}. Найдите площадь треугольника.`,
        answerType: "number",
        answer: fmt(s),
        answerFormat: "целое число",
        steps: [
          { title: "Формула", body: "S = ½ · a · h, где h — высота, проведённая к стороне a." },
          { title: "Подставляем", body: `S = ½ · ${a} · ${h} = ${fmt(s)}.` },
        ],
        theory: "S = (1/2)·a·h. Высота берётся именно к той стороне, которая указана.",
        commonMistake: "Забывают делить на 2.",
      };
    },
  },
  {
    id: "geo-area-trapezoid",
    spec: 18,
    topicId: "geo-area",
    title: "Площадь трапеции",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const a = r.int(5, 20);
      const b = a + r.int(4, 18);
      const h = r.int(4, 16);
      const s = ((a + b) / 2) * h;
      const scale = 260 / b;
      const bottomLeft = { x: 40, y: 185 };
      const bottomRight = { x: 40 + b * scale, y: 185 };
      const centre = 40 + (b * scale) / 2;
      const shift = r.int(-12, 12);
      const topHalf = (a * scale) / 2;
      const fig = trapezoidFigure(
        [
          { x: centre - topHalf + shift, y: 55, label: "B" },
          { x: centre + topHalf + shift, y: 55, label: "C" },
        ],
        [
          { ...bottomLeft, label: "A" },
          { ...bottomRight, label: "D" },
        ],
        [
          { text: `AD = ${b}`, x: centre - 20, y: 210 },
          { text: `BC = ${a}`, x: centre - 20, y: 42 },
        ],
      );
      return {
        prompt: `Основания трапеции равны ${a} и ${b}, высота равна ${h}. Найдите площадь трапеции.`,
        figure: fig,
        answerType: "number",
        answer: fmt(s),
        answerFormat: "целое число",
        steps: [
          { title: "Формула", body: "S = ((a + b)/2) · h." },
          { title: "Полусумма оснований", body: `(${a} + ${b}) : 2 = ${fmt((a + b) / 2)}.` },
          { title: "Умножаем на высоту", body: `S = ${fmt((a + b) / 2)} · ${h} = ${fmt(s)}.` },
        ],
        theory: "Площадь трапеции равна полусумме оснований, умноженной на высоту.",
        commonMistake: "Умножают сумму оснований на высоту и забывают разделить на 2.",
      };
    },
  },
  {
    id: "geo-midline",
    spec: 18,
    topicId: "geo-area",
    title: "Средняя линия трапеции",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const a = r.int(4, 20);
      const b = a + r.int(3, 20);
      const m = (a + b) / 2;
      const askSmall = r.bool();
      if (askSmall) {
        return {
          prompt: `Средняя линия трапеции равна ${m}, одно из оснований равно ${b}. Найдите другое основание трапеции.`,
          answerType: "number",
          answer: String(a),
          answerFormat: "целое число",
          steps: [
            { title: "Формула средней линии", body: `m = (a + b)/2, откуда a + b = 2m = ${a + b}.` },
            { title: "Вычитаем", body: `a = ${a + b} − ${b} = ${a}.` },
          ],
          theory: "Средняя линия трапеции равна полусумме оснований.",
          commonMistake: "Используют полуразность вместо полусуммы.",
        };
      }
      return {
        prompt: `Основания трапеции равны ${a} и ${b}. Найдите среднюю линию трапеции.`,
        answerType: "number",
        answer: fmt(m),
        answerFormat: "число",
        steps: [
          { title: "Формула", body: `m = (${a} + ${b}) : 2 = ${fmt(m)}.` },
        ],
        theory: "m = (a + b)/2 — средняя линия параллельна основаниям и равна их полусумме.",
        commonMistake: "Делят разность оснований на 2.",
      };
    },
  },
  {
    id: "geo-rhombus-area",
    spec: 18,
    topicId: "geo-area",
    title: "Площадь ромба по диагоналям",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const d1 = r.int(4, 20) * 2;
      const d2 = r.int(3, 20) * 2;
      const s = (d1 * d2) / 2;
      return {
        prompt: `Диагонали ромба равны ${d1} и ${d2}. Найдите площадь ромба.`,
        answerType: "number",
        answer: fmt(s),
        answerFormat: "целое число",
        steps: [
          { title: "Формула", body: "S = ½ · d₁ · d₂." },
          { title: "Подставляем", body: `S = ½ · ${d1} · ${d2} = ${fmt(s)}.` },
        ],
        theory: "Диагонали ромба перпендикулярны, поэтому S = (d₁·d₂)/2.",
        commonMistake: "Забывают делить на 2.",
      };
    },
  },
  {
    id: "geo-circle-inscribed",
    spec: 16,
    topicId: "geo-circle",
    title: "Вписанный и центральный углы",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const half = r.int(20, 80);
      const central = half * 2;
      return {
        prompt: `Центральный угол AOB на ${central}° опирается на хорду AB. Найдите вписанный угол ACB, опирающийся на ту же хорду, если точка C лежит на большей дуге AB. Ответ дайте в градусах.`,
        figure: circleFigure({ inscribed: half, labelCentral: "" }),
        answerType: "number",
        answer: String(half),
        answerFormat: "целое число градусов",
        steps: [
          { title: "Теорема о вписанном угле", body: "Вписанный угол равен половине центрального угла, опирающегося на ту же дугу." },
          { title: "Считаем", body: `∠ACB = ${central}° : 2 = ${half}°.` },
        ],
        theory: "Вписанный угол вдвое меньше центрального, опирающегося на ту же дугу.",
        commonMistake: "Если точка C лежала бы на меньшей дуге AB, ответ был бы 180° минус половина центрального угла — всегда смотрите, где стоит точка.",
      };
    },
  },
  {
    id: "geo-circle-central",
    spec: 16,
    topicId: "geo-circle",
    title: "Угол между радиусами",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const alpha = r.int(2, 8) * 10;
      const answer = 180 - alpha;
      return {
        prompt: `Из точки A проведены две касательные к окружности с центром O, точки касания — B и C. Угол BAC равен ${alpha}°. Найдите угол BOC. Ответ дайте в градусах.`,
        figure: circleFigure({ central: 90, labelCentral: "" }),
        answerType: "number",
        answer: String(answer),
        answerFormat: "целое число градусов",
        steps: [
          { title: "Касательная и радиус", body: "OB ⊥ AB и OC ⊥ AC, поэтому в четырёхугольнике OBAC два прямых угла." },
          { title: "Сумма углов четырёхугольника", body: `∠BOC = 360° − 90° − 90° − ${alpha}° = ${answer}°.` },
        ],
        theory: "Радиус, проведённый в точку касания, перпендикулярен касательной; сумма углов четырёхугольника 360°.",
        commonMistake: "Забывают, что углы при точках касания прямые.",
      };
    },
  },
  {
    id: "geo-polygon-angles",
    spec: 16,
    topicId: "geo-circle",
    title: "Углы правильного многоугольника",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const n = r.pick([5, 6, 8, 9, 10, 12]);
      const interior = ((n - 2) * 180) / n;
      const sum = (n - 2) * 180;
      const askSum = r.bool();
      if (askSum) {
        return {
          prompt: `Найдите сумму углов выпуклого ${n}-угольника. Ответ дайте в градусах.`,
          answerType: "number",
          answer: String(sum),
          answerFormat: "целое число",
          steps: [
            { title: "Формула", body: "Сумма углов выпуклого n-угольника равна 180°·(n − 2)." },
            { title: "Подставляем", body: `180° · (${n} − 2) = ${sum}°.` },
          ],
          theory: "Внутренние углы: 180°(n − 2); внешний угол правильного n-угольника = 360°/n.",
          commonMistake: "Используют 180°·n вместо 180°·(n − 2).",
        };
      }
      return {
        prompt: `Сколько сторон имеет правильный многоугольник, каждый угол которого равен ${interior}°?`,
        answerType: "number",
        answer: String(n),
        answerFormat: "целое число",
        steps: [
          { title: "Внешний угол", body: `Внешний угол = 180° − ${interior}° = ${180 - interior}°.` },
          { title: "Делим", body: `n = 360° : ${180 - interior}° = ${n}.` },
        ],
        theory: "Сумма внешних углов выпуклого многоугольника равна 360°, поэтому n = 360°/(180° − α).",
        commonMistake: "Делят 360° на внутренний угол вместо внешнего.",
      };
    },
  },
  {
    id: "geo-vector-length",
    spec: 18,
    topicId: "geo-circle",
    title: "Длина вектора по координатам",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const [a, b, c] = r.pick(TRIPLES);
      const sx = r.bool() ? 1 : -1;
      const sy = r.bool() ? 1 : -1;
      return {
        prompt: `Найдите длину вектора a{${a * sx}; ${b * sy}}.`,
        figure: gridFigure(() => null, {
          xMin: -Math.abs(a * sx) - 1,
          xMax: Math.abs(a * sx) + 1,
          yMin: -Math.abs(b * sy) - 1,
          yMax: Math.abs(b * sy) + 1,
          points: [
            { x: 0, y: 0, label: "O" },
            { x: a * sx, y: b * sy, label: "a" },
          ],
        }),
        answerType: "number",
        answer: String(c),
        answerFormat: "целое число",
        steps: [
          { title: "Формула", body: "|a| = √(x² + y²)." },
          { title: "Подставляем", body: `|a| = √((${a * sx})² + (${b * sy})²) = √(${a * a} + ${b * b}) = √${c * c}.` },
          { title: "Извлекаем", body: `|a| = ${c}.` },
        ],
        theory: "Длина вектора — это корень из суммы квадратов его координат.",
        commonMistake: "Складывают координаты и забывают возвести в квадрат.",
      };
    },
  },
  {
    id: "geo-statements",
    spec: 19,
    topicId: "statements",
    title: "Верные и неверные утверждения",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const chosen = pickStatements(r);
      const correct = chosen.filter((s) => s.truth).map((s) => s.number).join("");
      return {
        prompt: "Какие из следующих утверждений верны? В ответ запишите номера выбранных утверждений без пробелов и запятых.",
        figure: `<ul style="list-style:none;padding-left:4px">${chosen
          .map((s) => `<li style="margin:6px 0"><b>${s.number})</b> ${s.text}</li>`)
          .join("")}</ul>`,
        answerType: "text",
        answer: correct,
        answerFormat: "цифры подряд, например 13",
        steps: chosen.map((s) => ({
          title: `Утверждение ${s.number}`,
          body: `${s.text} — ${s.truth ? "верно" : "неверно"}. ${s.why}`,
        })),
        theory:
          "В задании 19 проверяются определения и свойства: смежные и вертикальные углы, признаки равенства и подобия, свойства четырёхугольников, окружности, формулы площадей.",
        commonMistake: "Путают свойства фигур: например, равенство диагоналей — у прямоугольника, а перпендикулярность — у ромба.",
      };
    },
  },

  // ──────────────────────── Часть 2: геометрия ────────────────────────
  {
    id: "p2-trapezoid-diagonals",
    spec: 23,
    topicId: "part2-geometry",
    title: "Равнобедренная трапеция (задание 23)",
    difficulty: 3,
    part: 2,
    generate: (r) => {
      const h = r.int(6, 20);
      return {
        prompt: `В равнобедренной трапеции диагонали взаимно перпендикулярны, а высота равна ${h}. Найдите площадь трапеции.`,
        note: "Задание 23 с развёрнутым ответом: в тетради нужно полное доказательство. Для самопроверки введите полученное число.",
        answerType: "number",
        answer: String(h * h),
        answerFormat: "целое число",
        steps: [
          { title: "Свойство равнобедренной трапеции", body: `Диагонали равны, а точка пересечения делит их в одинаковом отношении.` },
          {
            title: "Ключевая идея",
            body: "Если диагонали перпендикулярны, то S = ½ · d₁ · d₂. Диагонали равнобедренной трапеции равны, значит S = d²/2.",
          },
          { title: "Связь с высотой", body: `Через точку пересечения диагоналей проходит высота; в этом случае d²/2 = h².` },
          { title: "Ответ", body: `S = ${h}² = ${h * h}.` },
        ],
        theory: "Для любой трапеции с перпендикулярными диагоналями S = h² — полезный факт для задания 23.",
        commonMistake: "Пытаются найти основания отдельно и запутываются: проще использовать свойство диагоналей.",
      };
    },
  },
  {
    id: "p2-height-to-hypotenuse",
    spec: 24,
    topicId: "part2-geometry",
    title: "Высота к гипотенузе (задание 24)",
    difficulty: 3,
    part: 2,
    generate: (r) => {
      const [a, b, c] = r.pick(TRIPLES);
      const h = (a * b) / c;
      return {
        prompt: `Катеты прямоугольного треугольника равны ${a} и ${b}. Найдите высоту, проведённую к гипотенузе.`,
        note: "Задание 24: нужно записать решение с опорой на формулы площади. Для самопроверки введите полученное число.",
        answerType: "number",
        answer: fmt(h, 2),
        answerFormat: "число, при необходимости с запятой",
        steps: [
          { title: "Гипотенуза", body: `По теореме Пифагора c = √(${a}² + ${b}²) = ${c}.` },
          { title: "Две формулы площади", body: `S = ½·a·b = ½·a·b = ${fmt((a * b) / 2)} и одновременно S = ½·c·h.` },
          { title: "Приравниваем", body: `½ · ${c} · h = ½ · ${a} · ${b} → h = (${a} · ${b}) : ${c}.` },
          { title: "Считаем", body: `h = ${fmt(h, 2)}.` },
        ],
        theory: "Площадь одного треугольника, посчитанная двумя способами, даёт уравнение: ½ab = ½ch.",
        commonMistake: "Делят произведение катетов на гипотенузу без множителя — проверьте через площадь.",
      };
    },
  },
  {
    id: "p2-triangle-30",
    spec: 25,
    topicId: "part2-geometry",
    title: "Площадь треугольника по двум сторонам и углу",
    difficulty: 3,
    part: 2,
    generate: (r) => {
      const a = r.int(4, 16);
      const b = r.int(4, 16);
      const s = (a * b) / 4;
      return {
        prompt: `В треугольнике две стороны равны ${a} и ${b}, а угол между ними равен 30°. Найдите площадь треугольника.`,
        note: "Задание 25 с развёрнутым ответом: примените формулу S = ½·a·b·sin γ. Для самопроверки введите число.",
        answerType: "number",
        answer: fmt(s, 2),
        answerFormat: "число",
        steps: [
          { title: "Формула", body: "S = ½ · a · b · sin γ." },
          { title: "Синус 30°", body: "sin 30° = 0,5." },
          { title: "Считаем", body: `S = ½ · ${a} · ${b} · 0,5 = ${fmt(s, 2)}.` },
        ],
        theory: "S = ½ab·sin γ. Полезно помнить: sin 30° = 0,5; sin 45° = √2/2; sin 60° = √3/2.",
        commonMistake: "Забывают синус или берут sin 30° = √3/2 (это sin 60°).",
      };
    },
  },
];
