import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@countmein/core", "@countmein/db", "@countmein/agent"],
};

export default config;
