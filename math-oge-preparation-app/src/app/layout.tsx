import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Тренажёр ОГЭ по математике",
  description:
    "Тренировка на заданиях банка ФИПИ: генератор типовых задач ОГЭ по математике, мгновенная проверка, пошаговый разбор ошибок и похожие задания на закрепление.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">ОГЭ</span>
              <span>
                Математика
                <span className="block text-xs font-normal text-slate-500">тренажёр по заданиям банка ФИПИ</span>
              </span>
            </Link>
            <nav className="ml-auto flex flex-wrap gap-2 text-sm font-semibold">
              <Link href="/" className="rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100">
                Главная
              </Link>
              <Link href="/practice" className="rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100">
                Тренировка
              </Link>
              <Link href="/cheatsheets" className="rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100">
                Шпаргалки
              </Link>
              <Link href="/exam" className="rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100">
                Пробный вариант
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
          Задания формируются автоматически по типовым моделям банка ФИПИ (ОГЭ, математика, 9 класс): часть 1 — задания
          1–19, часть 2 — задания 20–25. Числа и сюжеты каждый раз новые.
        </footer>
      </body>
    </html>
  );
}
