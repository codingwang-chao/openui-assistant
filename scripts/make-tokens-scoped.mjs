/**
 * 把 design-system 的 global.css 转成作用域版本。
 *
 * 所有 `:root` token 挂到 `.ds-scope`，只影响套了 .ds-scope 的 Block；
 * 全局 `*` / `body` / `html` 规则改成作用域内，避免污染 HOS7 页面。
 *
 * 用法：npm run generate:tokens
 */
import { readFileSync, writeFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const src = fileURLToPath(new URL("src/registry/design-system/styles/global.css", root));
const out = fileURLToPath(new URL("src/registry/design-system/styles/tokens-scoped.css", root));

// 统一换行，Windows 上 global.css 是 CRLF，直接匹配会失败。
let css = readFileSync(src, "utf8").replace(/\r\n/g, "\n");

function replaceOnce(from, to, label) {
  if (!css.includes(from)) {
    throw new Error(`找不到要替换的片段：${label}`);
  }
  css = css.replace(from, to);
}

// 1. 基础 token 块（第一个 `:root {`）
const firstRoot = css.indexOf(":root {");
if (firstRoot < 0) throw new Error("找不到第一个 :root");
css = css.slice(0, firstRoot) + ".ds-scope {" + css.slice(firstRoot + ":root {".length);

// 2. 浅色主题（system light）
replaceOnce(
  `:root,
:root[data-harmony-token-set="system"][data-theme="light"],
[data-harmony-token-set="system"][data-theme="light"] {`,
  `.ds-scope,
[data-harmony-token-set="system"][data-theme="light"] .ds-scope {`,
  "浅色主题",
);

// 3. 深色主题（system / wearable）
replaceOnce(
  `:root[data-harmony-token-set="system"][data-theme="dark"],
[data-harmony-token-set="system"][data-theme="dark"] {`,
  `[data-harmony-token-set="system"][data-theme="dark"] .ds-scope {`,
  "system 深色主题",
);
replaceOnce(
  `:root[data-harmony-token-set="wearable"][data-theme="light"],
[data-harmony-token-set="wearable"][data-theme="light"] {`,
  `[data-harmony-token-set="wearable"][data-theme="light"] .ds-scope {`,
  "wearable 浅色主题",
);
replaceOnce(
  `:root[data-harmony-token-set="wearable"][data-theme="dark"],
[data-harmony-token-set="wearable"][data-theme="dark"] {`,
  `[data-harmony-token-set="wearable"][data-theme="dark"] .ds-scope {`,
  "wearable 深色主题",
);

// 4. @layer base 里的 shadcn token 也挂到 .ds-scope
replaceOnce(`  :root {\n`, `  .ds-scope {\n`, "shadcn 基础 token");

// 5. 深色 shadcn token 组
replaceOnce(
  `  :root[data-theme="dark"],
  :root[data-harmony-token-set="system"][data-theme="dark"],
  :root[data-harmony-token-set="wearable"][data-theme="dark"] {`,
  `  [data-theme="dark"] .ds-scope,
  [data-harmony-token-set="system"][data-theme="dark"] .ds-scope,
  [data-harmony-token-set="wearable"][data-theme="dark"] .ds-scope {`,
  "shadcn 深色 token",
);

// 6. 全局 * / body / html 规则改成作用域内
replaceOnce(
  `  * {
    border-color: var(--border);
  }

  body {
    background: var(--background);
    color: var(--foreground);
  }

  html {
    font-family: var(--harmony-font-family);
  }`,
  `  .ds-scope *,
  .ds-scope {
    border-color: var(--border);
  }

  /*
   * 原稿在这里还有 body / html 的全局字体与背景设置。
   * 作用域版本不能改整个页面，字体交给 styles/scope.css。
   */`,
  "全局 body / html 规则",
);

const header = `/*
 * design-system 的 Harmony token（作用域版）。
 *
 * 由 styles/global.css 自动转换而来：
 * - 所有 \`:root\` token 改成 \`.ds-scope\`，只影响套了 .ds-scope 的 Block；
 * - 全局 \`*\` / \`body\` / \`html\` 规则改成作用域内，避免污染 HOS7 页面；
 * - 其余材质类（.hm-material-*）和工具类保持原样。
 *
 * 不要手改这个文件：改 global.css，然后运行 npm run generate:tokens。
 */

`;

writeFileSync(out, header + css, "utf8");

const remaining = (css.match(/:root/g) || []).length;
console.log(`已写入 ${out}`);
console.log(`输出 ${statSync(out).size} 字节；剩余 :root ${remaining} 处（材质层选择器）`);
