import { checkSolutionLines } from "@/lib/solution-lines";
import { generateTask, similarTemplateIds, toPublicTask } from "@/lib/tasks";
import type { PublicTask } from "@/lib/tasks/core";
import { recordAttempt, touchLearner } from "@/lib/server/store";

export const dynamic = "force-dynamic";

/** Проверка решения, записанного построчно: каждая строка — шаг «выражение = результат». */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    learnerId?: string;
    templateId?: string;
    seed?: number;
    lines?: unknown;
  };
  const learnerId = String(body.learnerId ?? "");
  const templateId = String(body.templateId ?? "");
  const seed = Number(body.seed ?? 0);
  const lines = Array.isArray(body.lines)
    ? body.lines
        .map((l) => String(l).replace(/\r/g, ""))
        .slice(0, 60)
        .map((l) => l.slice(0, 400))
    : [];

  const task = generateTask(templateId, seed);
  if (!task) return Response.json({ error: "Задание не найдено" }, { status: 400 });

  const outcome = checkSolutionLines(lines, { answer: task.answer, answerType: task.answerType });

  if (learnerId) {
    try {
      await touchLearner(learnerId);
      await recordAttempt({
        learnerId,
        templateId,
        seed,
        spec: task.spec,
        topicId: task.topicId,
        userAnswer: lines.join("\n").slice(0, 4000),
        correctAnswer: task.answer,
        isCorrect: outcome.isCorrect,
        mode: "practice",
        isFollowUp: false,
      });
    } catch {
      // статистика не должна ломать тренировку
    }
  }

  const similar: PublicTask[] = [];
  for (const id of similarTemplateIds(templateId, 3)) {
    const s = 1 + Math.floor(Math.random() * 1_000_000_000);
    const t = generateTask(id, s);
    if (t) similar.push(toPublicTask(t));
  }

  return Response.json({
    isCorrect: outcome.isCorrect,
    correctAnswer: task.answer,
    answerFormat: task.answerFormat,
    steps: task.steps,
    theory: task.theory,
    commonMistake: task.commonMistake,
    topicTitle: task.topicTitle,
    title: task.title,
    spec: task.spec,
    userAnswer: outcome.answerText,
    similar,
    lines: outcome.lines,
    firstErrorLine: outcome.firstErrorLine,
    finalValue: outcome.finalValue,
    finalMatches: outcome.finalMatches,
  });
}
