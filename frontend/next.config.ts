import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Gera um servidor Node enxuto em .next/standalone (imagem Docker menor)
  output: 'standalone',
  reactStrictMode: true,
  // Importa só os ícones/componentes usados (build mais rápido)
  experimental: {
    optimizePackageImports: ['@mui/material', '@mui/icons-material'],
  },
};

export default nextConfig;
