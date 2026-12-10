import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Разрешаем dev-ресурсы (HMR) для preview-хоста Arena, иначе live-превью без горячей перезагрузки.
  allowedDevOrigins: ["3000-ijgvi19cj1q1n02631er7.e2b.app"],
};

export default nextConfig;
