import { answersMatch, generateTask, similarTemplateIds, toPublicTask } from "@/lib/tasks";
import type { PublicTask } from "@/lib/tasks/core";
import { recordAttempt, touchLearner } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    learnerId?: string;
    templateId?: string;
    seed?: number;
    answer?: string;
    mode?: string;
    isFollowUp?: boolean;
  };
  const learnerId = String(body.learnerId ?? "");
  const templateId = String(body.templateId ?? "");
  const seed = Number(body.seed ?? 0);
  const answer = String(body.answer ?? "");
  const isFollowUp = Boolean(body.isFollowUp);

  const task = generateTask(templateId, seed);
  if (!task) return Response.json({ error: "Задание не найдено" }, { status: 400 });

  const isCorrect = answersMatch(answer, task.answer, task.answerType);

  if (learnerId) {
    try {
      await touchLearner(learnerId);
      await recordAttempt({
        learnerId,
        templateId,
        seed,
        spec: task.spec,
        topicId: task.topicId,
        userAnswer: answer,
        correctAnswer: task.answer,
        isCorrect,
        mode: body.mode === "exam" ? "exam" : isFollowUp ? "fix" : "practice",
        isFollowUp,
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
    isCorrect,
    correctAnswer: task.answer,
    answerFormat: task.answerFormat,
    steps: task.steps,
    theory: task.theory,
    commonMistake: task.commonMistake,
    topicTitle: task.topicTitle,
    title: task.title,
    spec: task.spec,
    userAnswer: answer,
    similar,
  });
}
