#!/usr/bin/env node
/**
 * HOS7 registry 安装器（离线，等价于 skill 里的 `ds.py add`）。
 *
 * 官方组件以 registry item（`r/<name>.json`）发布，每个 item 声明它依赖的
 * 其它 item。这里按依赖闭包把 file.content 原样写到 JSON 里声明的路径
 * （`src/registry/hos7/...`），并把内部 import 的 `@/registry/hos7/...`
 * 改写成相对路径，这样 Next 和 `openui generate` 的 Node 环境都能解析，
 * 不依赖 tsconfig 的别名。
 *
 * 用法：
 *   node scripts/hos7-add.mjs card button input switch
 *   node scripts/hos7-add.mjs --all
 *
 * 只读官方 skill 目录，不联网。
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const REGISTRY =
  process.env.HOS7_REGISTRY ??
  path.join(
    process.env.USERPROFILE ?? process.env.HOME ?? "",
    ".agents",
    "skills",
    "hos7",
    "r",
  );

const requested = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const all = process.argv.includes("--all");

async function main() {
  if (!requested.length && !all) {
    console.error("usage: node scripts/hos7-add.mjs <name...> | --all");
    process.exit(1);
  }

  const names = all
    ? (await readdir(REGISTRY))
        .filter((file) => file.endsWith(".json") && file !== "hos7.json")
        .map((file) => file.replace(/\.json$/, ""))
    : requested;

  const installed = new Map();
  const externals = new Set();
  const queue = [...names];

  while (queue.length) {
    const name = queue.shift();
    if (installed.has(name)) continue;

    const item = await loadItem(name);
    if (!item) {
      console.warn(`  ! 跳过未知 item: ${name}`);
      continue;
    }
    installed.set(name, item);

    for (const dep of item.dependencies ?? []) externals.add(dep);
    for (const dep of item.registryDependencies ?? []) {
      const depName = dep.replace(/^@hos7\//, "");
      if (depName !== "theme-harmony" && !installed.has(depName)) queue.push(depName);
    }
  }

  let written = 0;
  for (const [name, item] of installed) {
    for (const file of item.files ?? []) {
      if (/\.(test|spec)\.[cm]?[jt]sx?$/.test(file.path)) continue;
      const dest = path.join(ROOT, file.path);
      const content = relativize(file.content ?? "", dest);
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, content, "utf8");
      written += 1;
    }
    console.log(`  + ${name}`);
  }

  console.log(`\n${installed.size} 个 item，${written} 个文件 -> src/registry/hos7/`);
  if (externals.size) {
    console.log(`npm 依赖：${[...externals].sort().join(" ")}`);
  }
}

async function loadItem(name) {
  try {
    const raw = await readFile(path.join(REGISTRY, `${name}.json`), "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** 把 `@/registry/hos7/X` 改写成相对目标文件的路径。 */
function relativize(content, dest) {
  return content.replace(
    /(["'])@\/registry\/hos7\/([^"']+)\1/g,
    (_match, quote, target) => {
      let rel = path
        .relative(path.dirname(dest), path.join(ROOT, "src", "registry", "hos7", target))
        .split(path.sep)
        .join("/");
      if (!rel.startsWith(".")) rel = `./${rel}`;
      return `${quote}${rel}${quote}`;
    },
  );
}

await main();
