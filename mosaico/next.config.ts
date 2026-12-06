import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mosaico vive dentro del repositorio de Kawa: sin esto, Next toma la raíz
  // de Kawa (y su configuración de Tailwind) y el build falla.
  turbopack: { root: __dirname },
};

export default nextConfig;
