import Link from "next/link";
import { ProgressSummary } from "@/components/ProgressSummary";
import { TEMPLATES, TOPIC_LIST, templatesByTopic } from "@/lib/tasks";

const BLOCKS: { id: "practice" | "algebra" | "geometry"; title: string; hint: string }[] = [
  {
    id: "practice",
    title: "Практико-ориентированные задания",
    hint: "Задания 1–5: один сюжет (план участка, тарифы, расчёты по формуле) и пять вопросов к нему.",
  },
  {
    id: "algebra",
    title: "Алгебра",
    hint: "Числа и вычисления, неравенства, прогрессии, функции и графики, уравнения, текстовые задачи, вероятность.",
  },
  {
    id: "geometry",
    title: "Геометрия",
    hint: "Углы, площади, подобие, окружности, многоугольники, векторы и верные утверждения.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-slate-900 p-8 text-white shadow-lg sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-300">ОГЭ · математика · 9 класс</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
          Тренажёр по заданиям банка ФИПИ: решаешь на компьютере, а если ошибся — получаешь разбор и похожие задачи
        </h1>
        <p className="mt-4 max-w-3xl text-slate-300">
          Каждое задание генерируется заново: условие, чертёж и числа меняются, а логика совпадает с типовыми заданиями
          банка ФИПИ. Ошиблись — увидите пошаговое решение, правило и три задания на закрепление.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/practice"
            className="rounded-xl bg-white px-6 py-3 font-semibold text-slate-900 shadow transition hover:bg-slate-200"
          >
            Начать тренировку
          </Link>
          <Link
            href="/exam"
            className="rounded-xl bg-sky-500 px-6 py-3 font-semibold text-white shadow transition hover:bg-sky-400"
          >
            Пройти вариант ОГЭ
          </Link>
          <Link
            href="/cheatsheets"
            className="rounded-xl border border-white/50 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
          >
            Шпаргалки и теория
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { n: `${TEMPLATES.length}`, label: "моделей заданий в банке" },
            { n: "25", label: "номеров КИМ, как на экзамене" },
            { n: "∞", label: "вариантов: числа не повторяются" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-white/10 p-4">
              <p className="text-2xl font-bold">{s.n}</p>
              <p className="text-sm text-slate-300">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <ProgressSummary />

      <section>
        <h2 className="text-2xl font-bold text-slate-900">Как это работает</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            {
              step: "1",
              title: "Выбираете тему или номер задания",
              text: "Можно тренироваться по одной теме, по номеру КИМ или по всем заданиям сразу.",
            },
            {
              step: "2",
              title: "Решаете и вводите ответ",
              text: "Формат ответа такой же, как в бланке ОГЭ: число, дробь или номер варианта.",
            },
            {
              step: "3",
              title: "Получаете разбор и закрепление",
              text: "При ошибке — пошаговое решение, правило, типичная ошибка и 3 похожих задания.",
            },
          ].map((c) => (
            <div key={c.step} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-800">
                {c.step}
              </span>
              <h3 className="mt-3 font-bold text-slate-900">{c.title}</h3>
              <p className="mt-1 text-slate-600">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-slate-900">Каталог заданий</h2>
        <p className="mt-1 text-slate-600">Структура повторяет демоверсию ФИПИ: часть 1 (1–19) и часть 2 (20–25).</p>
        <div className="mt-4 space-y-6">
          {BLOCKS.map((block) => {
            const topics = TOPIC_LIST.filter((t) => t.block === block.id);
            return (
              <div key={block.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900">{block.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{block.hint}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {topics.map((topic) => {
                    const count = templatesByTopic(topic.id).length;
                    return (
                      <Link
                        key={topic.id}
                        href={`/practice?topic=${topic.id}`}
                        className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 transition hover:border-slate-900 hover:bg-slate-50"
                      >
                        <span>
                          <span className="block font-semibold text-slate-900">{topic.title}</span>
                          <span className="text-xs text-slate-500">
                            Задания {topic.specRange} · {count}{" "}
                            {count === 1 ? "модель" : count < 5 ? "модели" : "моделей"}
                          </span>
                        </span>
                        <span className="text-slate-400">→</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Полезно знать</h2>
        <ul className="mt-3 space-y-2 text-slate-700">
          <li>• На экзамене на всю работу даётся 3 часа 55 минут; калькулятором пользоваться нельзя.</li>
          <li>• За часть 1 можно получить 19 первичных баллов (по 1 за задание), за часть 2 — 12 (по 2 за задание).</li>
          <li>• Отметка «3» ставится от 8 первичных баллов, «4» — от 15, «5» — от 22 (нужно решить часть 2).</li>
          <li>• Задания 1–5 всегда связаны одним сюжетом — читайте всю вводную часть внимательно.</li>
        </ul>
      </section>
    </div>
  );
}
