import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 覆盖 eslint-config-next 的默认忽略项。
  globalIgnores([
    // eslint-config-next 的默认忽略项：
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // 官方 HOS7 源码：按原样引入，不按本项目的规则重写。
    "src/registry/hos7/**",
    // design-system 的 Block 归档：依赖未补齐，只作参考。
    "src/registry/design-system/**",
  ]),
]);

export default eslintConfig;
