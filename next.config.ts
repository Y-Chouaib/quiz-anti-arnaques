import type { NextConfig } from "next";

const config: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  // Les données de démo sont lues à l’exécution : on les inclut dans le bundle serveur.
  outputFileTracingIncludes: { "/**": ["./data/**"] },
  devIndicators: false,
};
export default config;
