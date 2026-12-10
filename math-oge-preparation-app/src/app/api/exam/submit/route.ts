import { getDb } from "@/db";
import { examRuns } from "@/db/schema";
import { eq } from "drizzle-orm";
import { answersMatch, generateTask, scoreToGrade } from "@/lib/tasks";
import { recordAttempt, touchLearner } from "@/lib/server/store";

export const dynamic = "force-dynamic";

interface IncomingAnswer {
  templateId: string;
  seed: number;
  answer: string;
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    runId?: number;
    learnerId?: string;
    answers?: IncomingAnswer[];
    maxScore?: number;
  };
  const learnerId = String(body.learnerId ?? "");
  const answers = Array.isArray(body.answers) ? body.answers : [];

  const results = [] as {
    templateId: string;
    spec: number;
    title: string;
    topicId: string;
    prompt: string;
    note?: string;
    figure?: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    points: number;
    maxPoints: number;
    steps: { title: string; body: string }[];
    theory: string;
    commonMistake?: string;
  }[];

  let primary = 0;
  let part2Points = 0;
  let maxScore = 0;

  for (const a of answers) {
    const task = generateTask(String(a.templateId), Number(a.seed));
    if (!task) continue;
    const isCorrect = answersMatch(String(a.answer ?? ""), task.answer, task.answerType);
    const maxPoints = task.part === 2 ? 2 : 1;
    const points = isCorrect ? maxPoints : 0;
    primary += points;
    maxScore += maxPoints;
    if (task.part === 2) part2Points += points;
    results.push({
      templateId: task.templateId,
      spec: task.spec,
      title: task.title,
      topicId: task.topicId,
      prompt: task.prompt,
      note: task.note,
      figure: task.figure,
      userAnswer: String(a.answer ?? ""),
      correctAnswer: task.answer,
      isCorrect,
      points,
      maxPoints,
      steps: task.steps,
      theory: task.theory,
      commonMistake: task.commonMistake,
    });
    if (learnerId) {
      try {
        await recordAttempt({
          learnerId,
          templateId: task.templateId,
          seed: task.seed,
          spec: task.spec,
          topicId: task.topicId,
          userAnswer: String(a.answer ?? ""),
          correctAnswer: task.answer,
          isCorrect,
          mode: "exam",
          isFollowUp: false,
        });
      } catch {
        // игнорируем сбои статистики
      }
    }
  }

  const grade = scoreToGrade(primary, maxScore, part2Points);

  if (learnerId && Number(body.runId) > 0) {
    try {
      await touchLearner(learnerId);
      await (await getDb())
        .update(examRuns)
        .set({ primaryScore: primary, grade, finishedAt: new Date() })
        .where(eq(examRuns.id, Number(body.runId)));
    } catch {
      // не критично
    }
  }

  return Response.json({
    primary,
    maxScore,
    grade,
    correctCount: results.filter((r) => r.isCorrect).length,
    total: results.length,
    results,
  });
}
