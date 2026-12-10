import { TEMPLATES, generateTask } from "@/lib/tasks";

export const dynamic = "force-dynamic";

/** Диагностика для CI: прогоняет генерацию всех шаблонов и возвращает сбои. */
export async function GET() {
  const fails: { id: string; seed: number; err: string }[] = [];
  let ok = 0;
  for (const t of TEMPLATES) {
    for (const seed of [1, 42, 987654]) {
      try {
        const task = generateTask(t.id, seed);
        if (!task) fails.push({ id: t.id, seed, err: "null" });
        else ok++;
      } catch (e) {
        fails.push({ id: t.id, seed, err: String((e as Error)?.message ?? e).slice(0, 160) });
      }
    }
  }
  return Response.json({ total: ok + fails.length, ok, fails: fails.slice(0, 25) });
}
