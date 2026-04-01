import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export', // Obligatorio para hosting compartido sin Node
  images: {
    unoptimized: true, // GoDaddy no tiene el motor de optimización de imágenes de Next
  },
  // Si tu web no está en la raíz (ej: dominio.com/web/), añade:
  // basePath: '/web',
};

export default nextConfig;
