// Портативный запуск тренажёра (Windows exe): поднимает встроенный сервер
// и открывает приложение в браузере. PostgreSQL не обязателен: без него
// работают задания, проверка ответов, построчная проверка и шпаргалки,
// а статистика просто показывает нули (см. src/lib/server/store.ts).
process.env.NODE_ENV = "production";
process.env.PORT = process.env.PORT || "3000";
process.env.HOSTNAME = process.env.HOSTNAME || "127.0.0.1";
process.env.DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db";

// В pkg-сборке встроенный модуль inspector недоступен (ERR_INSPECTOR_NOT_AVAILABLE),
// а Next требует его на верхнем уровне (лог «Debugger port», cpu-профилирование).
// Подставляем безопасную заглушку ДО загрузки сервера.
const Module = require("module");
const originalRequire = Module.prototype.require;
Module.prototype.require = function (id) {
  if (id === "inspector" || id === "node:inspector") {
    return {
      url: () => undefined,
      Session: class InspectorSessionStub {
        connect() {}
        disconnect() {}
        post() {}
        on() {}
      },
    };
  }
  return originalRequire.apply(this, arguments);
};

// Next вычисляет path.relative(process.cwd(), dir). При запуске exe рабочий
// каталог — другой (даже другой диск на Windows), и relative() возвращает
// АБСОЛЮТНЫЙ путь, из-за чего Next склеивает пути дважды и не находит манифесты.
// Делаем «рабочий каталог» равным каталогу standalone-сборки (виртуальная ФС pkg).
const path = require("path");
const realCwd = process.cwd();
const standaloneDir = path.join(__dirname, "..", ".next", "standalone");
process.cwd = () => standaloneDir;

// server.js делает process.chdir(__dirname) — в виртуальной ФС exe каталога
// не существует, поэтому перехватываем смену каталога и глушим ошибку.
const realChdir = process.chdir;
process.chdir = (dir) => {
  try {
    return realChdir.call(process, dir);
  } catch {
    /* portable-сборка: рабочий каталог задан через process.cwd() выше */
  }
};

require("../.next/standalone/server.js");

const http = require("http");
const { spawn } = require("child_process");

const url = `http://127.0.0.1:${process.env.PORT}`;
let opened = false;

function launch() {
  if (opened) return;
  opened = true;
  console.log("");
  console.log("  Тренажёр ОГЭ по математике запущен: " + url);
  console.log("  Не закрывайте это окно, пока пользуетесь тренажёром.");
  console.log("");
  if (process.platform === "win32") {
    try {
      // cwd передаём настоящий: process.cwd() уже подменён на каталог snapshot.
      spawn("cmd", ["/c", "start", "", url], { cwd: realCwd, detached: true, stdio: "ignore" }).unref();
    } catch {
      /* браузер не открылся — ссылка напечатана выше */
    }
  }
}

function waitReady(retries) {
  const req = http.get(url, (res) => {
    res.resume();
    launch();
  });
  req.on("error", () => {
    if (retries > 0) setTimeout(() => waitReady(retries - 1), 400);
    else launch();
  });
  req.setTimeout(1500, () => {
    req.destroy();
    if (retries > 0) setTimeout(() => waitReady(retries - 1), 400);
    else launch();
  });
}

setTimeout(() => waitReady(120), 300);
