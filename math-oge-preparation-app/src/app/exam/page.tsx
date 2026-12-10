import ExamRunner from "@/components/ExamRunner";

export const dynamic = "force-dynamic";

export default function ExamPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Пробный вариант ОГЭ</h1>
        <p className="mt-1 text-slate-600">
          Полный вариант по структуре КИМ с таймером 3 ч 55 мин. После завершения — первичный балл, отметка и разбор
          каждого задания.
        </p>
      </div>
      <ExamRunner />
    </div>
  );
}
