import { nodeResolve } from "@rollup/plugin-node-resolve";
import json from "@rollup/plugin-json";
import terser from "@rollup/plugin-terser";
import dts from "rollup-plugin-dts";

export default [
  // 1. Library build (CJS + ESM) from tsc output
  {
    input: "./dist/esm/src/index.js",
    output: [
      { file: "./dist/index.cjs", format: "cjs", sourcemap: true },
      { file: "./dist/index.mjs", format: "esm", sourcemap: true },
    ],
    plugins: [nodeResolve(), json(), terser()],
  },
  // 2. CLI bin build from tsc output
  {
    input: "./dist/esm/src/cli.js",
    output: {
      file: "./dist/cli.mjs",
      format: "esm",
      sourcemap: true,
      banner: "#!/usr/bin/env node",
    },
    plugins: [nodeResolve(), json(), terser()],
  },
  // 3. Bundle emitted declarations into dist/index.d.ts
  {
    input: "./dist/types/src/index.d.ts",
    output: { file: "./dist/index.d.ts", format: "esm" },
    plugins: [dts()],
  },
];
