// Разбор и вычисление арифметических выражений из строк ученика.
// Поддерживаем: + − × · * ÷ : / ^, скобки, %, √, модуль |…|,
// десятичная запятая, надстрочные ² ³, неявное умножение 2(3 + 4).

export type EvalResult = { ok: true; value: number } | { ok: false; error: string };

type Token =
  | { kind: "num"; value: number }
  | { kind: "plus" }
  | { kind: "minus" }
  | { kind: "mul" }
  | { kind: "div" }
  | { kind: "pow" }
  | { kind: "lparen" }
  | { kind: "rparen" }
  | { kind: "pct" }
  | { kind: "sqrt" };

/** Приводит запись ученика к каноническому виду перед разбором. */
export function normalizeExpr(src: string): string {
  let s = src
    .replace(/[\u2212\u2013\u2014]/g, "-") // − – — → минус
    .replace(/[×⋅∙·]/g, "*") // × ⋅ ∙ · → умножение
    .replace(/[÷∶]/g, "/") // ÷ ∶ → деление
    .replace(/:/g, "/") // двоеточие — деление (6 : 2)
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/sqrt/gi, "√")
    .replace(/\|([^|]+)\|/g, "√(($1)^2)") // |a| = √(a²)
    .replace(/[₽$€°]/g, "")
    .replace(/\s+/g, "");
  if (s.startsWith(",")) s = `0.${s.slice(1)}`;
  s = s.replace(/(\d),(\d)/g, "$1.$2"); // десятичная запятая
  return s;
}

function tokenize(s: string): Token[] {
  const out: Token[] = [];
  const isDigit = (c: string | undefined): boolean => c !== undefined && c >= "0" && c <= "9";
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (isDigit(c) || (c === "." && isDigit(s[i + 1]))) {
      let j = i;
      if (c === ".") j++; // ведущая точка: .5
      while (j < s.length && isDigit(s[j])) j++;
      if (s[j] === "." && isDigit(s[j + 1])) {
        j++;
        while (j < s.length && isDigit(s[j])) j++;
      }
      out.push({ kind: "num", value: Number(s.slice(i, j)) });
      i = j;
      continue;
    }
    switch (c) {
      case "+":
        out.push({ kind: "plus" });
        break;
      case "-":
        out.push({ kind: "minus" });
        break;
      case "*":
        out.push({ kind: "mul" });
        break;
      case "/":
        out.push({ kind: "div" });
        break;
      case "^":
        out.push({ kind: "pow" });
        break;
      case "(":
        out.push({ kind: "lparen" });
        break;
      case ")":
        out.push({ kind: "rparen" });
        break;
      case "%":
        out.push({ kind: "pct" });
        break;
      case "√":
        out.push({ kind: "sqrt" });
        break;
      default:
        throw new Error(`неизвестный символ «${c}»`);
    }
    i++;
  }
  return out;
}

function parseTokens(toks: Token[]): number {
  let pos = 0;
  const peek = (): Token | undefined => toks[pos];
  const prevKind = (): string | null => (pos > 0 ? toks[pos - 1]!.kind : null);

  const parseExpr = (): number => {
    let v = parseTerm();
    for (;;) {
      const t = peek();
      if (t && (t.kind === "plus" || t.kind === "minus")) {
        pos++;
        const r = parseTerm();
        v = t.kind === "plus" ? v + r : v - r;
      } else break;
    }
    return v;
  };

  const parseTerm = (): number => {
    let v = parseUnary();
    for (;;) {
      const t = peek();
      if (t && (t.kind === "mul" || t.kind === "div")) {
        pos++;
        const r = parseUnary();
        if (t.kind === "mul") {
          v *= r;
        } else {
          if (r === 0) throw new Error("деление на ноль");
          v /= r;
        }
      } else if (t && t.kind === "lparen") {
        // неявное умножение: 2(3 + 4), (1 + 2)(3 + 4)
        v *= parseUnary();
      } else if (t && (t.kind === "num" || t.kind === "sqrt")) {
        const pk = prevKind();
        if (pk === "rparen" || pk === "pct" || pk === "num" || pk === "sqrt") {
          v *= parseUnary();
        } else break;
      } else break;
    }
    return v;
  };

  const parseUnary = (): number => {
    const t = peek();
    if (t && t.kind === "minus") {
      pos++;
      return -parseUnary();
    }
    if (t && t.kind === "plus") {
      pos++;
      return parseUnary();
    }
    return parsePower();
  };

  const parsePower = (): number => {
    const base = parsePostfix();
    const t = peek();
    if (t && t.kind === "pow") {
      pos++;
      const exp = parseUnary();
      const r = Math.pow(base, exp);
      if (Number.isNaN(r)) throw new Error("недопустимое возведение в степень");
      return r;
    }
    return base;
  };

  const parsePostfix = (): number => {
    let v = parsePrimary();
    while (peek()?.kind === "pct") {
      pos++;
      v /= 100;
    }
    return v;
  };

  const parsePrimary = (): number => {
    const t = peek();
    if (!t) throw new Error("выражение оборвано");
    if (t.kind === "num") {
      pos++;
      return t.value;
    }
    if (t.kind === "lparen") {
      pos++;
      const v = parseExpr();
      if (peek()?.kind !== "rparen") throw new Error("не закрыта скобка");
      pos++;
      return v;
    }
    if (t.kind === "sqrt") {
      pos++;
      const v = parsePostfix();
      if (v < 0) throw new Error("корень из отрицательного числа");
      const r = Math.sqrt(v);
      if (!Number.isFinite(r)) throw new Error("не удалось вычислить корень");
      return r;
    }
    if (t.kind === "rparen") throw new Error("лишняя закрывающая скобка");
    if (t.kind === "pct") throw new Error("знак % не к чему применить");
    throw new Error("неожиданный знак в выражении");
  };

  const value = parseExpr();
  if (pos < toks.length) throw new Error("лишние символы в выражении");
  return value;
}

/** Вычисляет выражение. Никогда не бросает исключение — возвращает результат или текст ошибки. */
export function evalExpression(src: string): EvalResult {
  try {
    const s = normalizeExpr(src);
    if (!s) return { ok: false, error: "пустое выражение" };
    const toks = tokenize(s);
    if (toks.length === 0) return { ok: false, error: "пустое выражение" };
    const value = parseTokens(toks);
    if (!Number.isFinite(value)) return { ok: false, error: "результат не является числом" };
    return { ok: true, value };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "не удалось вычислить" };
  }
}
