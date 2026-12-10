import { generateTask, toPublicTask } from "@/lib/tasks";
import { pickTemplate, weakTemplateIds } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    learnerId?: string;
    mode?: string;
    topicId?: string;
    spec?: number;
  };
  const learnerId = String(body.learnerId ?? "");
  const mode = body.mode === "fix" ? "fix" : "practice";
  const weak = mode === "fix" && learnerId ? await weakTemplateIds(learnerId) : undefined;
  const tpl = pickTemplate({
    topicId: body.topicId,
    spec: body.spec ? Number(body.spec) : undefined,
    mode,
    weakTemplateIds: weak,
  });
  if (!tpl) {
    return Response.json({ error: "Задания по выбранному фильтру не найдены" }, { status: 404 });
  }
  const seed = 1 + Math.floor(Math.random() * 1_000_000_000);
  const task = generateTask(tpl.id, seed);
  if (!task) return Response.json({ error: "Не удалось сгенерировать задание" }, { status: 500 });
  return Response.json({ task: toPublicTask(task) });
}
