import { nodeResolve } from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import json from "@rollup/plugin-json";
import terser from "@rollup/plugin-terser";
import dts from "rollup-plugin-dts";

export default [
  {
    input: "./dist/esm/index.js",
    output: [
      { file: "./dist/index.cjs", format: "cjs", sourcemap: true },
      { file: "./dist/index.mjs", format: "esm", sourcemap: true },
    ],
    plugins: [nodeResolve(), commonjs(), json(), terser()],
  },
  {
    input: "./dist/types/index.d.ts",
    output: { file: "./dist/index.d.ts", format: "esm" },
    plugins: [dts()],
  },
];
