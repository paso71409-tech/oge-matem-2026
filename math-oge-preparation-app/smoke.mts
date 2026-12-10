import { TEMPLATES, generateTask, answersMatch, buildVariant, similarTemplateIds } from "./src/lib/tasks/index.ts";
let bad = 0;
for (const t of TEMPLATES) {
  for (let i = 0; i < 200; i++) {
    const seed = 1 + i * 7919;
    try {
      const task = generateTask(t.id, seed);
      if (!task) { console.log("NULL", t.id); bad++; continue; }
      if (task.answer === undefined || String(task.answer).trim() === "") { console.log("EMPTY ANSWER", t.id, seed, task.prompt.slice(0, 60)); bad++; }
      const ok = answersMatch(task.answer, task.answer, task.answerType);
      if (!ok) { console.log("SELF-MISMATCH", t.id, seed, task.answer); bad++; }
      if (Number.isNaN(Number(String(task.answer).replace(",", "."))) === false) {
        // numeric answer, fine
      }
    } catch (e) {
      console.log("THROW", t.id, seed, String(e).slice(0, 120)); bad++;
      break;
    }
  }
}
console.log("templates:", TEMPLATES.length, "problems:", bad);
const v = buildVariant(12345, true);
console.log("variant specs:", v.map((x) => x.spec).join(","));
const story = v.filter((x) => x.spec <= 5).map((x) => x.seed);
console.log("story seeds equal:", new Set(story).size === 1);
console.log("similar for geo-pythagoras:", similarTemplateIds("geo-pythagoras").join(","));

// --- построчная проверка решений (выражения + строки решения) ---
const { checkSolutionLines } = await import("./src/lib/solution-lines.ts");
const { evalExpression } = await import("./src/lib/expr.ts");

let stepBad = 0;
const ev = (src: string, expect: number | null) => {
  const r = evalExpression(src);
  if (expect === null) {
    if (r.ok) {
      console.log("EVAL-EXPECTED-ERROR", src, "→", r.value);
      stepBad++;
    }
  } else if (!r.ok) {
    console.log("EVAL-ERROR", src, r.error);
    stepBad++;
  } else if (Math.abs(r.value - expect) > 1e-9) {
    console.log("EVAL-MISMATCH", src, r.value, "≠", expect);
    stepBad++;
  }
};
ev("12 + 8 * 3", 36);
ev("(2 + 3) * 4", 20);
ev("10 : 4", 2.5);
ev("2^5", 32);
ev("√81", 9);
ev("150 · 12%", 18);
ev("1/3 + 1/6", 0.5);
ev("−3 + 7", 4);
ev("0,5 * 4", 2);
ev("3² + 4²", 25);
ev("|−5| + 3", 8);
ev("2(3 + 4)", 14);
ev("6 : 0", null);
ev("2 +", null);
ev("abc", null);

const chk = (
  ls: string[],
  answer: string,
  answerType: "number" | "text" | "choice",
  label: string,
  expectOk: boolean,
  expectErrLine: number | null,
) => {
  const out = checkSolutionLines(ls, { answer, answerType });
  if (out.isCorrect !== expectOk || out.firstErrorLine !== expectErrLine) {
    console.log("STEP-FAIL", label, JSON.stringify(out));
    stepBad++;
  }
};

chk(["12 + 8 * 3 = 36", "36 : 6 = 6"], "6", "number", "correct-steps", true, null);
chk(["12 + 8 * 3 = 40"], "36", "number", "wrong-line", false, 1);
chk(["12 + 8 * 3 = 36", "36 : 6 = 7"], "6", "number", "wrong-second", false, 2);
chk(["100 − 40 = 60 : 3 = 20"], "20", "number", "chain-ok", true, null);
chk(["24 + 6 = 30 : 5 = 6"], "6", "number", "chain-seq", true, null);
chk(["x = 3"], "3", "number", "x-line", true, null);
chk(["2x + 3 = 9", "x = 3"], "3", "number", "equation", true, null);
chk(["6 : 0 = 1"], "1", "number", "div-zero", false, 1);
chk(["Ответ: 6"], "6", "number", "answer-prefix", true, null);
chk(["150 · 2 = 300 руб"], "300", "number", "units-one-side", true, null);
chk(["3 ч = 180 мин"], "180", "number", "units-diff", false, null);
chk(["3 · 60 = 180 мин"], "180", "number", "units-ok", true, null);
chk(["= 6"], "6", "number", "rhs-only", true, null);
chk(["x = 2 или x = 3"], "3", "number", "or-roots", true, null);
chk(["x₁ = 3"], "3", "number", "subscript", true, null);
chk(["5 > 3"], "3", "number", "comparison", false, null);
chk([], "6", "number", "empty", false, null);
chk(["просто текст"], "6", "number", "text-only", false, null);
console.log("solution-lines problems:", stepBad);
