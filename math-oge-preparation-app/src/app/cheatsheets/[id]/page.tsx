import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CHEATSHEETS, cheatSheetById, type CheatItem } from "@/content/cheats";

export const dynamicParams = false;

export function generateStaticParams() {
  return CHEATSHEETS.map((sheet) => ({ id: sheet.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const sheet = cheatSheetById(id);
  return { title: sheet ? `${sheet.title} — Шпаргалки` : "Шпаргалки" };
}

function CheatBlock({ item }: { item: CheatItem }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <h3 className="font-semibold text-slate-900">{item.title}</h3>
      {item.text ? <p className="mt-1 text-sm leading-relaxed text-slate-700">{item.text}</p> : null}
      {item.formulas && item.formulas.length > 0 ? (
        <div className="mt-2 space-y-1 rounded-lg border border-slate-100 bg-white px-3 py-2 font-mono text-sm text-slate-800">
          {item.formulas.map((formula, i) => (
            <p key={i}>{formula}</p>
          ))}
        </div>
      ) : null}
      {item.bullets && item.bullets.length > 0 ? (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-700">
          {item.bullets.map((bullet, i) => (
            <li key={i}>{bullet}</li>
          ))}
        </ul>
      ) : null}
      {item.example ? (
        <p className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-sm leading-relaxed text-sky-900">
          <span className="font-semibold">Пример: </span>
          {item.example}
        </p>
      ) : null}
      {item.warn ? (
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-900">
          <span className="font-semibold">Частая ошибка: </span>
          {item.warn}
        </p>
      ) : null}
    </div>
  );
}

export default async function CheatSheetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sheet = cheatSheetById(id);
  if (!sheet) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/cheatsheets" className="text-sm font-semibold text-sky-700 hover:text-sky-900">
          ← Все шпаргалки
        </Link>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{sheet.title}</h1>
        <p className="mt-2 max-w-2xl text-slate-700">{sheet.description}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="h-max rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Разделы</p>
          <ul className="mt-2 space-y-1 text-sm">
            {sheet.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block rounded-lg px-2 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-6">
          {sheet.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
              <div className="mt-4 space-y-4">
                {section.items.map((item) => (
                  <CheatBlock key={item.title} item={item} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
