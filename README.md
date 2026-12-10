# Тренажёр ОГЭ по математике

Веб-тренажёр для подготовки к ОГЭ по математике (9 класс): 25 позиций КИМ как на экзамене,
генератор задач с новыми числами каждый раз, мгновенная проверка, построчная проверка решения
(как в бланке ОГЭ), разбор с ошибками и закрепление, пробный вариант и раздел «Шпаргалки».

Структура позиций сверена с официальными материалами ФИПИ **ОГЭ 2027** (демо, спецификация,
кодификатор): часть 1 — задания 1–19 (краткий ответ, №7 и №13 — формат «одна цифра»),
часть 2 — задания 20–25 (развёрнутый ответ), максимум 31 первичный балл.

## Стек

- Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4
- PostgreSQL + Drizzle ORM (статистика и результаты попыток)

## Быстрый старт (локально)

Скачайте архив с [страницы релизов](https://github.com/paso71409-tech/oge-matem-2026/releases)
(`oge-matem-2026-v*.zip`) и распакуйте — или клонируйте репозиторий:

```bash
git clone https://github.com/paso71409-tech/oge-matem-2026.git
```

### Способ A — Docker (нужен только Docker)

```bash
cd oge-matem-2026/math-oge-preparation-app
docker compose up --build
# → http://localhost:3000
```

Поднимет PostgreSQL и приложение одной командой; таблицы создаются автоматически при первом старте.
Остановка: `Ctrl+C`, данные БД сохраняются в томе `pgdata`.

### Способ B — вручную (нужны Node.js 20+ и PostgreSQL)

```bash
cd oge-matem-2026/math-oge-preparation-app
npm install

# 1) PostgreSQL: docker run -d --name oge-pg \
#      -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=app_db \
#      -p 5432:5432 postgres:16
#    или установленный локально: createdb app_db

# 2) Указать базу:
echo 'DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app_db' > .env.local

# 3) Создать таблицы и запустить:
npx drizzle-kit push
npm run dev
# → http://localhost:3000
```

Без базы страницы открываются, но проверка ответов и статистика будут падать — `DATABASE_URL` обязателен.

## Команды

| Команда | Что делает |
|---|---|
| `npm run dev` | дев-сервер на :3000 |
| `npm run build` / `npm start` | продакшен-сборка и запуск |
| `npm run typecheck` | проверка типов |
| `npm run lint` | ESLint |
| `npx tsx src/lib/tasks/smoke.mts` | самопроверка генераторов и построчной проверки |

## Структура

```
math-oge-preparation-app/
├── src/app/                  # страницы: /, /practice, /exam, /cheatsheets, api/*
├── src/components/           # тренажёр, карточка задания, панели результата
├── src/lib/tasks/            # шаблоны заданий по номерам КИМ (генераторы)
├── src/lib/                  # expr — вычисления; solution-lines — построчная проверка
├── src/content/cheats/       # контент шпаргалок (алгебра, геометрия, задания 1–5)
└── src/db/                   # Drizzle-схема PostgreSQL
```

## Разделы приложения

- **Тренировка** (`/practice`) — по теме, номеру КИМ, только свои ошибки; ответ или построчное решение
- **Пробный вариант** (`/exam`) — 25 заданий подряд, как на экзамене
- **Шпаргалки** (`/cheatsheets`) — формулы и разборы типовых сюжетов
