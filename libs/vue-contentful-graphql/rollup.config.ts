import type { RollupOptions } from "rollup";
import { nodeResolve } from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import json from "@rollup/plugin-json";
import terser from "@rollup/plugin-terser";
import dts from "rollup-plugin-dts";
import pkg from "./package.json" with { type: "json" };

const config: RollupOptions[] = [
  {
    input: "./dist/esm/index.js",
    external: [
      ...Object.keys(pkg.dependencies || {}),
      ...Object.keys("peerDependencies" in pkg ? pkg.peerDependencies : {}),
      /^graphql\//,
    ],
    output: [
      {
        file: "./dist/index.cjs",
        format: "cjs",
        exports: "named",
        sourcemap: true,
      },
      {
        file: "./dist/index.mjs",
        format: "esm",
        sourcemap: true,
      },
    ],
    plugins: [nodeResolve(), commonjs(), json(), terser()],
  },
  {
    input: "./dist/types/index.d.ts",
    output: { file: "./dist/index.d.ts", format: "esm" },
    plugins: [dts()],
  },
];

export default config;
