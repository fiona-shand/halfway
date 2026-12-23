import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  // GitHub Pages serves the site from /halfway. Unset locally.
  basePath: process.env.BASE_PATH || undefined,
};

export default config;
