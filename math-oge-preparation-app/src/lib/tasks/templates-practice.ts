// Сюжетный блок заданий 1–5 (практико-ориентированные задачи ОГЭ).
// Все пять шаблонов строятся из одного и того же плана участка: если передать одинаковый
// seed, получится связанный вариант, как в реальном КИМ.

import { Rng, type TaskTemplate } from "./core";
import { plotFigure } from "./figures";

interface Plot {
  cellsX: number;
  cellsY: number;
  cellM: number;
  W: number;
  H: number;
  house: { x: number; y: number; w: number; h: number };
  gh: { x: number; y: number; w: number; h: number };
  houseArea: number;
  ghArea: number;
  gardenArea: number;
  totalArea: number;
  fence: number;
  seedRate: number;
  packSize: number;
  figure: string;
  intro: string;
}

function makePlot(r: Rng): Plot {
  const cellsX = r.int(8, 11);
  const cellsY = r.int(6, 9);
  const cellM = 2;
  const W = cellsX * cellM;
  const H = cellsY * cellM;
  const house = { x: 0, y: 0, w: r.int(2, 3), h: r.int(2, 3) };
  const gw = r.int(2, 3);
  const gh = { x: cellsX - gw, y: cellsY - r.int(2, 3), w: gw, h: r.int(2, 3) };
  const area = (c: { w: number; h: number }) => c.w * c.h * cellM * cellM;
  const houseArea = area(house);
  const ghArea = area(gh);
  const totalArea = W * H;
  const gardenArea = totalArea - houseArea - ghArea;
  const gateWidth = r.int(3, 4);
  const fence = 2 * (W + H) - gateWidth;
  const seedRate = r.pick([15, 20, 25, 30]);
  const packSize = r.pick([250, 500, 300]);
  const figure = plotFigure({
    widthCells: cellsX,
    heightCells: cellsY,
    house,
    greenhouse: gh,
    gateSide: r.pick(["top", "bottom", "left", "right"]),
    labels: [
      { text: `${W} м`, x: (cellsX * 34) / 2 - 18, y: cellsY * 34 - 6 },
      { text: `${H} м`, x: 6, y: (cellsY * 34) / 2 },
    ],
  });
  const intro =
    `На плане изображён дачный участок. Сторона каждой клетки на плане соответствует ${cellM} м. ` +
    `Участок имеет прямоугольную форму, его размер — ${W} м × ${H} м. ` +
    `На участке расположен дом (отмечен синим), теплица (отмечена жёлтым); оставшуюся площадь занимает огород. ` +
    `Ворота для входа на участок отмечены красным штрихом.`;
  return {
    cellsX,
    cellsY,
    cellM,
    W,
    H,
    house,
    gh,
    houseArea,
    ghArea,
    gardenArea,
    totalArea,
    fence,
    seedRate,
    packSize,
    figure,
    intro,
  };
}

export const PRACTICE_TEMPLATES: TaskTemplate[] = [
  {
    id: "plot-1-area",
    spec: 1,
    topicId: "practice",
    title: "Сюжет: площадь участка",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const p = makePlot(r);
      return {
        prompt: `${p.intro} Найдите площадь участка (в м²).`,
        figure: p.figure,
        answerType: "number",
        answer: String(p.totalArea),
        answerFormat: "целое число",
        steps: [
          { title: "Считаем клетки", body: `План содержит ${p.cellsX} · ${p.cellsY} = ${p.cellsX * p.cellsY} клеток.` },
          { title: "Площадь одной клетки", body: `Сторона клетки ${p.cellM} м, значит её площадь ${p.cellM * p.cellM} м².` },
          { title: "Итог", body: `${p.cellsX * p.cellsY} · ${p.cellM * p.cellM} = ${p.totalArea} м² (или ${p.W} · ${p.H}).` },
        ],
        theory: "Площадь прямоугольника равна произведению его сторон. На плане площадь клетки = (сторона клетки)².",
        commonMistake: "Умножают стороны в клетках, забывая перевести клетку в метры.",
      };
    },
  },
  {
    id: "plot-2-fence",
    spec: 2,
    topicId: "practice",
    title: "Сюжет: длина забора",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const p = makePlot(r);
      const gate = 2 * (p.W + p.H) - p.fence;
      return {
        prompt: `${p.intro} Участок нужно обнести забором. Сколько метров забора нужно купить, если ширина ворот ${gate} м и их забором не закрывают?`,
        figure: p.figure,
        answerType: "number",
        answer: String(p.fence),
        answerFormat: "целое число",
        steps: [
          { title: "Периметр", body: `P = 2·(${p.W} + ${p.H}) = ${2 * (p.W + p.H)} м.` },
          { title: "Вычитаем ворота", body: `${2 * (p.W + p.H)} − ${gate} = ${p.fence} м.` },
        ],
        theory: "Периметр прямоугольника: P = 2(a + b). Из него вычитают ширину ворот.",
        commonMistake: "Забывают вычесть ворота или вычитают их дважды.",
      };
    },
  },
  {
    id: "plot-3-house",
    spec: 3,
    topicId: "practice",
    title: "Сюжет: площадь дома",
    difficulty: 1,
    part: 1,
    generate: (r) => {
      const p = makePlot(r);
      return {
        prompt: `${p.intro} Найдите площадь, которую занимает дом (в м²).`,
        figure: p.figure,
        answerType: "number",
        answer: String(p.houseArea),
        answerFormat: "целое число",
        steps: [
          { title: "Размеры дома в клетках", body: `Дом занимает ${p.house.w} × ${p.house.h} клеток = ${p.house.w * p.house.h} клетки.` },
          { title: "Переводим в метры", body: `${p.house.w * p.house.h} · ${p.cellM * p.cellM} = ${p.houseArea} м².` },
        ],
        theory: "Считаем количество клеток под фигурой и умножаем на площадь одной клетки.",
        commonMistake: "Считают клетки по одной стороне, а не площадь.",
      };
    },
  },
  {
    id: "plot-4-percent",
    spec: 4,
    topicId: "practice",
    title: "Сюжет: проценты площади",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const p = makePlot(r);
      const pct = Math.round((p.ghArea / p.totalArea) * 100);
      return {
        prompt: `${p.intro} Сколько процентов всей площади участка занимает теплица? Ответ округлите до целого числа процентов.`,
        figure: p.figure,
        answerType: "number",
        answer: String(pct),
        answerFormat: "целое число процентов",
        steps: [
          { title: "Площадь теплицы", body: `Теплица занимает ${p.gh.w} × ${p.gh.h} клеток = ${p.ghArea} м².` },
          { title: "Доля от всей площади", body: `${p.ghArea} : ${p.totalArea} = ${((p.ghArea / p.totalArea) * 100).toFixed(2)}%.` },
          { title: "Округляем", body: `≈ ${pct}%.` },
        ],
        theory: "Процент = (часть / целое) · 100%.",
        commonMistake: "Делят целое на часть вместо части на целое.",
      };
    },
  },
  {
    id: "plot-5-seeds",
    spec: 5,
    topicId: "practice",
    title: "Сюжет: расчёт упаковок",
    difficulty: 2,
    part: 1,
    generate: (r) => {
      const p = makePlot(r);
      const need = Math.ceil((p.gardenArea * p.seedRate) / p.packSize);
      return {
        prompt: `${p.intro} Площадь огорода — ${p.gardenArea} м². Удобрение расходуется по ${p.seedRate} г на 1 м², а продаётся в упаковках по ${p.packSize} г. Какое наименьшее количество упаковок нужно купить, чтобы удобрить весь огород?`,
        figure: p.figure,
        answerType: "number",
        answer: String(need),
        answerFormat: "целое число упаковок",
        steps: [
          { title: "Всего удобрения", body: `${p.gardenArea} · ${p.seedRate} = ${p.gardenArea * p.seedRate} г.` },
          { title: "Делим на упаковку", body: `${p.gardenArea * p.seedRate} : ${p.packSize} = ${((p.gardenArea * p.seedRate) / p.packSize).toFixed(2)} упаковки.` },
          { title: "Округляем вверх", body: `Нужно ${need} упаковки — округляем в большую сторону.` },
        ],
        theory: "В практических задачах на «сколько упаковок» округление всегда в большую сторону.",
        commonMistake: "Округляют по правилам арифметики вниз, из-за чего удобрения не хватает.",
      };
    },
  },
];
