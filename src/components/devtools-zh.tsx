"use client";

import { useEffect } from "react";

/**
 * OpenUI Inspect 开发者工具浮层的中文文案。
 *
 * 这个浮层是第三方的（@openuidev/devtools，开发环境从 CDN 加载）。它只提供英文
 * 文案，也没有暴露标签或 i18n 属性，所以这个只在开发环境生效的层就地改写它渲染
 * 出来的文本和无障碍标签。它只作用于 `[data-openui-devtools-root]`，不碰应用
 * 自己的 DOM，删掉也不会有副作用。
 *
 * 这个浮层是开发者工具，不会进入生产构建。
 */

const PHRASES: Record<string, string> = {
  // 头部、启动器和设置。
  "OpenUI Inspect": "OpenUI 检查器",
  "Open OpenUI Inspect": "打开 OpenUI 检查器",
  "Close OpenUI Inspect": "关闭 OpenUI 检查器",
  "Reset events": "清空事件",
  "Devtools settings": "开发者工具设置",
  Settings: "设置",
  "Inspect ran into a problem": "检查器遇到了问题",
  "No events captured yet.": "尚未捕获任何事件。",
  "OpenUI Debug": "OpenUI 调试",
  "Auto-open on error": "出错时自动打开",
  "Show errors only": "仅显示错误",
  Theme: "主题",
  Position: "位置",
  Light: "浅色",
  Dark: "深色",
  "Switch to dark theme": "切换到深色主题",
  "Switch to light theme": "切换到浅色主题",
  "Top left": "左上",
  "Top right": "右上",
  "Bottom left": "左下",
  "Bottom right": "右下",

  // 可靠性提示条。
  "Your users may see these errors in production": "你的用户可能会在生产环境看到这些错误",
  "Try OpenUI Autofix": "试试 OpenUI Autofix",
  "Automatically fix 88% of the errors": "自动修复 88% 的错误",
  "Track requests & generations for free": "免费追踪请求与生成",
  "Get API key": "获取 API 密钥",
  "View docs": "查看文档",

  // 部署提示和横幅。
  "Ready to share your app?": "准备好分享你的应用了吗？",
  "Deploy from your project folder to your Vercel account.":
    "在项目目录中部署到你的 Vercel 账户。",
  "Deployment docs": "部署文档",
  "Dismiss deployment hint": "关闭部署提示",
  "Deploy your OpenUI app": "部署你的 OpenUI 应用",
  "Copy deploy command": "复制部署命令",
  "Dismiss deployment banner": "关闭部署横幅",
  "Copied. Run it in a terminal from your project folder.":
    "已复制。请在项目的终端中运行。",
  "Copy failed. Select the command to copy it manually.": "复制失败，请手动选中命令复制。",

  // 事件行。
  "Toggle stack trace": "展开或收起堆栈",
  Copy: "复制",
  Copied: "已复制",
  "(no detail)": "（无详情）",
  "LLM:request": "LLM：请求",
  "LLM:response": "LLM：响应",
  "LLM:error": "LLM：错误",

  // OpenUI Lang 流式输出行。
  "OpenUI Lang stream": "OpenUI Lang 流",
  Streaming: "流式生成中",
  Interrupted: "已中断",
  "The Renderer unmounted before the stream settled": "流结束前渲染器已卸载",
  "Stream duration": "流时长",
  "Toggle OpenUI Lang stream details": "展开或收起 OpenUI Lang 流详情",
  "Incomplete input": "输入不完整",
  "Wait until the stream finishes": "请等待流结束",
  "Empty response": "空响应",
  "No createLibrary() call detected": "未检测到 createLibrary() 调用",
  "Open this response in OpenUI Debug": "在 OpenUI 调试中打开此响应",
  Debug: "调试",
  "(empty response)": "（空响应）",
  "Unknown OpenUI Lang error": "未知的 OpenUI Lang 错误",
  error: "错误",
  info: "信息",
  warning: "警告",

  // OpenUI 调试面板。
  "How to use OpenUI Debug": "如何使用 OpenUI 调试",
  "Close help": "关闭帮助",
  "Open OpenUI Debug in a new window": "在新窗口中打开 OpenUI 调试",
  "Return OpenUI Debug to the tray": "将 OpenUI 调试收回侧栏",
  "Close OpenUI Debug window": "关闭 OpenUI 调试窗口",
  "Close OpenUI Debug": "关闭 OpenUI 调试",
  "Debug ran into a problem": "调试器遇到了问题",
  "This preview crashed": "预览崩溃了",
  "No library registered.": "未注册组件库。",
  "Allow popups for this origin to eject OpenUI Debug.":
    "允许此站点弹出窗口，以便在新窗口中打开 OpenUI 调试。",
  "Resize editor": "调整编辑器宽度",
  "Debug panels": "调试面板",
  Render: "渲染",
  Validation: "校验",
  Tree: "树",
  Stream: "流",
  "Playback controls": "回放控制",
  Pause: "暂停",
  Resume: "继续",
  "Stream (replay as simulated LLM output)": "流式回放（模拟模型输出）",
  Chunks: "分片",
  "Chunk strategy": "分片策略",
  Speed: "速度",
  "Playback speed": "回放速度",
  Seed: "种子",
  "Chunk seed": "分片种子",
  "(input too large)": "（输入过大）",
  "Step one chunk": "前进一个分片",
  "Reset playback": "重置回放",

  // 额度和计费行。
  "Add credits to keep going": "添加额度以继续",
  "Looks like this workspace is out of OpenUI Cloud credits. Purchase credits, or bring your own OpenAI, Anthropic, or Google key (BYOK) at no extra cost, then try your request again. This notice is only shown in development.":
    "这个工作区的 OpenUI Cloud 额度已用完。你可以购买额度，或接入自己的 OpenAI、Anthropic 或 Google 密钥（BYOK），无需额外费用，然后重试请求。此提示仅在开发环境显示。",
  "Rate limit reached": "已达到速率限制",
  "This workspace has hit a rate limit, usually from sending requests too quickly, or exceeding the per-model token/request limit for the current plan. Wait a moment and try again. This notice is only shown in development.":
    "这个工作区触发了速率限制，通常是因为请求发送过快，或超出了当前套餐的单模型 token/请求上限。请稍后重试。此提示仅在开发环境显示。",
  "Purchase Credits": "购买额度",
  "Add your own key": "使用自己的密钥",
};

/** 带数值的短语，用正则匹配，而不是固定字符串。 */
const PATTERNS: { pattern: RegExp; replace: (match: RegExpMatchArray) => string }[] = [
  { pattern: /^Unresolved: (.+)$/, replace: (m) => `未解析：${m[1]}` },
  { pattern: /^Orphaned: (.+)$/, replace: (m) => `孤立：${m[1]}` },
  { pattern: /^Streaming(\.\.\.|…)?$/, replace: () => "流式生成中" },
  { pattern: /^Loading renderer/, replace: () => "正在加载渲染器…" },
];

/** 「1 error」/「2 errors」，用在启动器的 title 属性上。 */
const COUNT_ERRORS = /^(\d+) errors?$/;

/** 计数会渲染成 `<span>[数量]statement{s}</span>`，文本节点是拼在一起的。 */
const TALLY = /^(\d+)(statement|error|orphaned statement)s?$/;
const TALLY_LABELS: Record<string, string> = {
  statement: "条语句",
  error: "个错误",
  "orphaned statement": "条孤立语句",
};

const CODE_TAGS = "pre, code, textarea, input, script, style";
const ATTRIBUTES = ["title", "aria-label", "placeholder"] as const;

function translatePhrase(phrase: string): string | null {
  const direct = PHRASES[phrase];
  if (direct) return direct;

  const count = phrase.match(COUNT_ERRORS);
  if (count) return `${count[1]} 个错误`;

  for (const { pattern, replace } of PATTERNS) {
    const match = phrase.match(pattern);
    if (match) return replace(match);
  }

  return null;
}

/** 保留原来的首尾空白，行内文本的间距才不会变。 */
function translateValue(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const translated = translatePhrase(trimmed);
  if (!translated) return null;

  const start = value.indexOf(trimmed);
  return value.slice(0, start) + translated + value.slice(start + trimmed.length);
}

function setText(node: Text, next: string) {
  if (node.nodeValue !== next) node.nodeValue = next;
}

/** 翻译计数文案，同时保留里面嵌套的数值元素。 */
function translateTally(element: Element) {
  const match = (element.textContent ?? "").match(TALLY);
  if (!match) return;

  const nodes = Array.from(element.childNodes).filter(
    (child): child is Text => child.nodeType === Node.TEXT_NODE,
  );
  if (nodes.length === 0) return;

  setText(nodes[0], TALLY_LABELS[match[2]] ?? match[2]);
  for (const node of nodes.slice(1)) setText(node, "");
}

function translateRoot(root: Element) {
  // 先处理计数文案：它们的文本节点是碎片（"statement" + "s"），
  // 单看一个节点匹配不上词表。
  for (const element of root.querySelectorAll("span")) translateTally(element);

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    if (text.parentElement?.closest(CODE_TAGS)) continue;
    if (text.parentElement && TALLY.test(text.parentElement.textContent ?? "")) continue;

    const next = translateValue(text.nodeValue ?? "");
    if (next !== null) setText(text, next);
  }

  for (const element of root.querySelectorAll(ATTRIBUTES.map((name) => `[${name}]`).join(","))) {
    for (const attribute of ATTRIBUTES) {
      const value = element.getAttribute(attribute);
      if (!value) continue;
      const next = translateValue(value);
      if (next !== null && next !== value) element.setAttribute(attribute, next);
    }
  }
}

export function DevtoolsZh() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    let frame = 0;
    const run = () => {
      frame = 0;
      for (const root of document.querySelectorAll("[data-openui-devtools-root]")) {
        translateRoot(root);
      }
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(run);
    };

    // 浮层的 bundle 加载完之后才会创建小部件宿主，所以观察 body，
    // 持续翻译小部件渲染或更新的内容。
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRIBUTES],
    });
    schedule();

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
