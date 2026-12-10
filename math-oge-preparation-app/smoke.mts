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
