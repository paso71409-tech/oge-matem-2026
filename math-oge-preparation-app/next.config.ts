import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Автономная сборка: папка .next/standalone запускается без node_modules — нужна для portable-exe.
  output: "standalone",
  // Разрешаем dev-ресурсы (HMR) для preview-хоста Arena, иначе live-превью без горячей перезагрузки.
  allowedDevOrigins: ["3000-ijgvi19cj1q1n02631er7.e2b.app"],
};

export default nextConfig;
