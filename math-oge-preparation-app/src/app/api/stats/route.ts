import { getStats } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const learnerId = url.searchParams.get("learnerId") ?? "";
  if (!learnerId) {
    return Response.json({
      totalAttempts: 0,
      totalCorrect: 0,
      accuracy: 0,
      streak: 0,
      topics: [],
      needsWork: [],
      unresolved: [],
      recentExams: [],
    });
  }
  try {
    const stats = await getStats(learnerId);
    return Response.json(stats);
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 });
  }
}
