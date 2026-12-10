import PracticeTrainer from "@/components/PracticeTrainer";

export const dynamic = "force-dynamic";

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; spec?: string; mode?: string }>;
}) {
  const sp = await searchParams;
  const spec = sp.spec && Number(sp.spec) >= 1 && Number(sp.spec) <= 25 ? Number(sp.spec) : undefined;
  const onlyMistakes = sp.mode === "fix";
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Тренировка заданий</h1>
        <p className="mt-1 text-slate-600">
          Задания формируются по моделям банка ФИПИ: решите задание, введите ответ и нажмите «Проверить». При ошибке
          получите пошаговый разбор и три похожих задания на закрепление.
        </p>
      </div>
      <PracticeTrainer initialTopicId={sp.topic} initialSpec={spec} initialOnlyMistakes={onlyMistakes} />
    </div>
  );
}
