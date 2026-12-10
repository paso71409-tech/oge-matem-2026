// SVG-рисунки к заданиям: координатная сетка, числовая прямая, чертежи.

interface GridOptions {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  cell?: number;
  points?: { x: number; y: number; label?: string }[];
  showNumbers?: boolean;
  color?: string;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Универсальный график функции на клетчатой координатной плоскости. */
export function gridFigure(fn: (x: number) => number | null, o: GridOptions): string {
  const cell = o.cell ?? 22;
  const pad = 10;
  const w = (o.xMax - o.xMin) * cell;
  const h = (o.yMax - o.yMin) * cell;
  const X = (x: number) => (x - o.xMin) * cell;
  const Y = (y: number) => (o.yMax - y) * cell;
  const out: string[] = [];
  const showNumbers = o.showNumbers ?? (o.xMax - o.xMin) <= 12;

  for (let gx = Math.ceil(o.xMin); gx <= Math.floor(o.xMax); gx++) {
    out.push(`<line x1="${X(gx)}" y1="0" x2="${X(gx)}" y2="${h}" stroke="#e2e8f0" stroke-width="1"/>`);
  }
  for (let gy = Math.ceil(o.yMin); gy <= Math.floor(o.yMax); gy++) {
    out.push(`<line x1="0" y1="${Y(gy)}" x2="${w}" y2="${Y(gy)}" stroke="#e2e8f0" stroke-width="1"/>`);
  }
  if (o.xMin <= 0 && o.xMax >= 0) {
    out.push(`<line x1="${X(0)}" y1="0" x2="${X(0)}" y2="${h}" stroke="#64748b" stroke-width="1.5"/>`);
  }
  if (o.yMin <= 0 && o.yMax >= 0) {
    out.push(`<line x1="0" y1="${Y(0)}" x2="${w}" y2="${Y(0)}" stroke="#64748b" stroke-width="1.5"/>`);
  }
  if (showNumbers) {
    for (let gx = Math.ceil(o.xMin); gx <= Math.floor(o.xMax); gx++) {
      if (gx === 0) continue;
      out.push(`<text x="${X(gx) + 1}" y="${Math.min(h - 2, Y(0) + 11)}" font-size="9" fill="#94a3b8">${gx}</text>`);
    }
    for (let gy = Math.ceil(o.yMin); gy <= Math.floor(o.yMax); gy++) {
      if (gy === 0) continue;
      out.push(`<text x="${Math.min(w - 3, X(0) + 4)}" y="${Y(gy) - 3}" font-size="9" fill="#94a3b8">${gy}</text>`);
    }
  }

  // кривая
  const steps = Math.max(2, Math.round(w));
  let d = "";
  let open = false;
  let prev: number | null = null;
  const span = o.yMax - o.yMin;
  for (let i = 0; i <= steps; i++) {
    const x = o.xMin + (i / steps) * (o.xMax - o.xMin);
    const y = fn(x);
    if (y === null || !Number.isFinite(y) || y < o.yMin - span * 0.35 || y > o.yMax + span * 0.35) {
      open = false;
      prev = null;
      continue;
    }
    const jump = prev !== null && Math.abs(y - prev) > span;
    const cmd = !open || jump ? "M" : "L";
    d += `${cmd}${X(x).toFixed(1)} ${Y(y).toFixed(1)} `;
    open = true;
    prev = y;
  }
  out.push(`<path d="${d.trim()}" fill="none" stroke="${o.color ?? "#1d4ed8"}" stroke-width="2.6" stroke-linecap="round"/>`);

  for (const p of o.points ?? []) {
    out.push(`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="#dc2626"/>`);
    if (p.label) {
      out.push(
        `<text x="${X(p.x) + 7}" y="${Y(p.y) - 7}" font-size="12" font-weight="600" fill="#dc2626">${esc(p.label)}</text>`,
      );
    }
  }

  return `<svg viewBox="0 0 ${w + pad * 2} ${h + pad * 2}" width="${w + pad * 2}" height="${h + pad * 2}" style="max-width:100%"><g transform="translate(${pad},${pad})">${out.join("")}</g></svg>`;
}

export interface NumberLineOptions {
  marks: { value: number; label: string; color?: string }[];
}

export function numberLine(o: NumberLineOptions): string {
  const w = 420;
  const h = 90;
  const cx = w / 2;
  const scale = 26;
  const out: string[] = [];
  out.push(`<line x1="10" y1="55" x2="${w - 10}" y2="55" stroke="#475569" stroke-width="2"/>`);
  out.push(`<path d="M${w - 6} 55 l-10 -5 v10 z" fill="#475569"/>`);
  for (let i = -7; i <= 7; i++) {
    out.push(`<line x1="${cx + i * scale}" y1="50" x2="${cx + i * scale}" y2="60" stroke="#475569" stroke-width="1.5"/>`);
  }
  for (const m of o.marks) {
    out.push(`<circle cx="${cx + m.value * scale}" cy="55" r="5" fill="${m.color ?? "#dc2626"}"/>`);
    out.push(
      `<text x="${cx + m.value * scale}" y="80" font-size="16" font-weight="600" fill="${m.color ?? "#dc2626"}" text-anchor="middle">${esc(m.label)}</text>`,
    );
  }
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="max-width:100%">${out.join("")}</svg>`;
}

/** Треугольник по трём точкам с подписями вершин. */
export function triangleFigure(
  pts: { x: number; y: number; label: string }[],
  labels: { text: string; x: number; y: number }[] = [],
  rightAngle?: { at: { x: number; y: number }; dx: number; dy: number },
): string {
  const p = pts.map((t) => `${t.x},${t.y}`).join(" ");
  const out: string[] = [`<polygon points="${p}" fill="#eff6ff" stroke="#1e40af" stroke-width="2"/>`];
  for (const t of pts) {
    out.push(`<circle cx="${t.x}" cy="${t.y}" r="3.5" fill="#1e40af"/>`);
    out.push(`<text x="${t.x + 8}" y="${t.y - 8}" font-size="16" font-weight="600" fill="#0f172a">${esc(t.label)}</text>`);
  }
  if (rightAngle) {
    const { at, dx, dy } = rightAngle;
    const s = 16;
    out.push(
      `<path d="M${at.x + Math.sign(dx) * s} ${at.y} L${at.x + Math.sign(dx) * s} ${at.y + Math.sign(dy) * s} L${at.x} ${at.y + Math.sign(dy) * s}" fill="none" stroke="#1e40af" stroke-width="1.8"/>`,
    );
  }
  for (const l of labels) {
    out.push(`<text x="${l.x}" y="${l.y}" font-size="15" font-weight="600" fill="#b91c1c">${esc(l.text)}</text>`);
  }
  return `<svg viewBox="0 0 340 230" width="340" height="230" style="max-width:100%">${out.join("")}</svg>`;
}

/** Трапеция с высотой. */
export function trapezoidFigure(
  a: { x: number; y: number; label: string }[],
  b: { x: number; y: number; label: string }[],
  labels: { text: string; x: number; y: number }[],
): string {
  const poly = [a[0], a[1], b[1], b[0]].map((t) => `${t.x},${t.y}`).join(" ");
  const out: string[] = [`<polygon points="${poly}" fill="#eff6ff" stroke="#1e40af" stroke-width="2"/>`];
  for (const t of [...a, ...b]) {
    out.push(`<circle cx="${t.x}" cy="${t.y}" r="3.5" fill="#1e40af"/>`);
    out.push(`<text x="${t.x + 7}" y="${t.y - 8}" font-size="16" font-weight="600" fill="#0f172a">${esc(t.label)}</text>`);
  }
  // высота: из правой верхней вершины перпендикулярно к нижнему основанию
  const hx = a[1].x;
  const hy = b[1].y;
  out.push(`<line x1="${hx}" y1="${a[1].y}" x2="${hx}" y2="${hy}" stroke="#b91c1c" stroke-width="2" stroke-dasharray="6 4"/>`);
  out.push(`<rect x="${hx}" y="${hy - 12}" width="12" height="12" fill="none" stroke="#b91c1c" stroke-width="1.6"/>`);
  out.push(`<text x="${hx + 6}" y="${(a[1].y + hy) / 2}" font-size="14" font-weight="600" fill="#b91c1c">h</text>`);
  for (const l of labels) {
    out.push(`<text x="${l.x}" y="${l.y}" font-size="15" font-weight="600" fill="#b91c1c">${esc(l.text)}</text>`);
  }
  return `<svg viewBox="0 0 360 220" width="360" height="220" style="max-width:100%">${out.join("")}</svg>`;
}

/** Окружность с центром и отмеченным углом. */
export function circleFigure(o: {
  central?: number;
  inscribed?: number;
  labelCentral?: string;
  labelInscribed?: string;
  radius?: number;
}): string {
  const cx = 170;
  const cy = 115;
  const R = o.radius ?? 80;
  const out: string[] = [];
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#f8fafc" stroke="#1e40af" stroke-width="2"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="3.5" fill="#1e40af"/>`);
  out.push(`<text x="${cx + 6}" y="${cy + 16}" font-size="15" font-weight="600" fill="#0f172a">O</text>`);
  if (o.central !== undefined) {
    const half = (o.central / 2) * (Math.PI / 180);
    const p1 = { x: cx - R * Math.cos(half), y: cy - R * Math.sin(half) };
    const p2 = { x: cx - R * Math.cos(half), y: cy + R * Math.sin(half) };
    out.push(`<line x1="${cx}" y1="${cy}" x2="${p1.x}" y2="${p1.y}" stroke="#1e40af" stroke-width="2"/>`);
    out.push(`<line x1="${cx}" y1="${cy}" x2="${p2.x}" y2="${p2.y}" stroke="#1e40af" stroke-width="2"/>`);
    out.push(`<text x="${cx - 60}" y="${cy + 5}" font-size="15" font-weight="600" fill="#0f172a">${esc(o.labelCentral ?? "")}</text>`);
  }
  if (o.inscribed !== undefined) {
    const half = (o.inscribed / 2) * (Math.PI / 180);
    const bx = cx + R * Math.cos(half);
    const by = cy - R * Math.sin(half);
    out.push(`<circle cx="${bx}" cy="${by}" r="3.5" fill="#dc2626"/>`);
    out.push(`<text x="${bx + 8}" y="${by - 8}" font-size="15" font-weight="600" fill="#0f172a">A</text>`);
    const a1 = { x: cx + R * Math.cos(half + 0.9), y: cy + R * Math.sin(half + 0.9) };
    out.push(`<circle cx="${a1.x}" cy="${a1.y}" r="3.5" fill="#1e40af"/>`);
    out.push(`<line x1="${bx}" y1="${by}" x2="${a1.x}" y2="${a1.y}" stroke="#1e40af" stroke-width="2"/>`);
    out.push(`<text x="${a1.x + 6}" y="${a1.y + 16}" font-size="15" font-weight="600" fill="#0f172a">B</text>`);
  }
  return `<svg viewBox="0 0 340 230" width="340" height="230" style="max-width:100%">${out.join("")}</svg>`;
}

/** План садового участка для сюжетных заданий 1–5. */
export function plotFigure(o: {
  widthCells: number;
  heightCells: number;
  house: { x: number; y: number; w: number; h: number };
  greenhouse: { x: number; y: number; w: number; h: number };
  labels: { text: string; x: number; y: number }[];
  gateSide: "top" | "bottom" | "left" | "right";
}): string {
  const cell = 34;
  const w = o.widthCells * cell;
  const h = o.heightCells * cell;
  const out: string[] = [];
  out.push(`<rect x="0" y="0" width="${w}" height="${h}" fill="#f0fdf4" stroke="#166534" stroke-width="3"/>`);
  // Сетка клеток — по ним считают стороны плана (сторона клетки указана в условии).
  for (let i = 1; i < o.widthCells; i++) {
    out.push(`<line x1="${i * cell}" y1="0" x2="${i * cell}" y2="${h}" stroke="#4ade80" stroke-width="1"/>`);
  }
  for (let j = 1; j < o.heightCells; j++) {
    out.push(`<line x1="0" y1="${j * cell}" x2="${w}" y2="${j * cell}" stroke="#4ade80" stroke-width="1"/>`);
  }
  const rect = (r: { x: number; y: number; w: number; h: number }, fill: string, stroke: string, text: string) => {
    out.push(`<rect x="${r.x * cell}" y="${r.y * cell}" width="${r.w * cell}" height="${r.h * cell}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`);
    out.push(
      `<text x="${(r.x + r.w / 2) * cell}" y="${(r.y + r.h / 2) * cell + 5}" font-size="14" font-weight="600" fill="#0f172a" text-anchor="middle">${esc(text)}</text>`,
    );
  };
  rect(o.house, "#dbeafe", "#1e40af", "дом");
  rect(o.greenhouse, "#fef9c3", "#a16207", "теплица");
  const mid = { x: w / 2, y: h / 2 };
  out.push(`<text x="${mid.x}" y="${mid.y + 5}" font-size="14" font-weight="600" fill="#166534" text-anchor="middle">огород</text>`);
  const gate =
    o.gateSide === "top"
      ? `<line x1="${w / 2 - 20}" y1="0" x2="${w / 2 + 20}" y2="0" stroke="#dc2626" stroke-width="6"/>`
      : o.gateSide === "bottom"
        ? `<line x1="${w / 2 - 20}" y1="${h}" x2="${w / 2 + 20}" y2="${h}" stroke="#dc2626" stroke-width="6"/>`
        : o.gateSide === "left"
          ? `<line x1="0" y1="${h / 2 - 20}" x2="0" y2="${h / 2 + 20}" stroke="#dc2626" stroke-width="6"/>`
          : `<line x1="${w}" y1="${h / 2 - 20}" x2="${w}" y2="${h / 2 + 20}" stroke="#dc2626" stroke-width="6"/>`;
  out.push(gate);
  for (const l of o.labels) {
    out.push(`<text x="${l.x}" y="${l.y}" font-size="15" font-weight="700" fill="#b91c1c">${esc(l.text)}</text>`);
  }
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="max-width:100%">${out.join("")}</svg>`;
}
