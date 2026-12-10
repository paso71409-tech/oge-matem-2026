import Link from "next/link";
import type { Metadata } from "next";
import { CHEATSHEETS } from "@/content/cheats";

export const metadata: Metadata = {
  title: "Шпаргалки и теория",
  description:
    "Формулы и разборы по темам ОГЭ: алгебра, геометрия и лайфхаки по заданиям 1–5 — шпаргалки в тренажёре.",
};

export default function CheatsheetsPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link href="/" className="text-sm font-semibold text-sky-700 hover:text-sky-900">
          ← На главную
        </Link>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Шпаргалки и теория</h1>
        <p className="mt-2 max-w-2xl text-slate-700">
          Формулы, свойства и пошаговые разборы типовых сюжетов — всё, что нужно под рукой перед тренировкой.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {CHEATSHEETS.map((sheet) => {
          const rules = sheet.sections.reduce((sum, section) => sum + section.items.length, 0);
          return (
            <Link
              key={sheet.id}
              href={`/cheatsheets/${sheet.id}`}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-900 hover:bg-slate-50"
            >
              <h2 className="text-lg font-bold text-slate-900">{sheet.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{sheet.description}</p>
              <p className="mt-4 text-xs font-semibold text-slate-500">
                {sheet.sections.length} разделов · {rules} правил и формул
              </p>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
        Совет: открывайте шпаргалку рядом с тренировкой —{" "}
        <Link href="/practice" className="font-semibold text-sky-700 hover:text-sky-900">
          перейти к заданиям
        </Link>
        .
      </div>
    </div>
  );
}
