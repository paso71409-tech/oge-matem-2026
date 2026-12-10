import { getDb } from "@/db";
import { examRuns } from "@/db/schema";
import { buildVariant, generateTask, toPublicTask } from "@/lib/tasks";
import { touchLearner } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    learnerId?: string;
    withPart2?: boolean;
    seed?: number;
  };
  const learnerId = String(body.learnerId ?? "");
  const withPart2 = Boolean(body.withPart2);
  const seed = Number.isFinite(Number(body.seed)) && Number(body.seed) > 0 ? Number(body.seed) : 1 + Math.floor(Math.random() * 1_000_000);

  const variant = buildVariant(seed, withPart2);
  const tasks = variant
    .map((v) => {
      const t = generateTask(v.templateId, v.seed);
      return t ? toPublicTask(t) : null;
    })
    .filter((t): t is NonNullable<typeof t> => t !== null);

  const maxScore = tasks.reduce((sum, t) => sum + (t.part === 2 ? 2 : 1), 0);

  let runId: number | null = null;
  if (learnerId && tasks.length > 0) {
    try {
      await touchLearner(learnerId);
      const inserted = await (await getDb())
        .insert(examRuns)
        .values({
          learnerId,
          seed,
          withPart2,
          totalItems: tasks.length,
          maxScore,
          details: variant,
        })
        .returning({ id: examRuns.id });
      runId = inserted[0]?.id ?? null;
    } catch {
      runId = null;
    }
  }

  return Response.json({ runId, seed, withPart2, maxScore, tasks });
}
