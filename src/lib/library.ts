/** `npm run generate` 的入口，负责写出 `src/generated/spec.json`。 */
import { baseExamplesZh, baseRulesZh } from "./base-prompt-zh";
import { library } from "./hos7";
import { pageSpecZh } from "./page-spec-zh";

/**
 * 聊天的组件库：HOS7 —— 按鸿蒙移动端规范设计的组件，加上 design-system
 * 归档的 42 个现成 Block，共 83 个组件，以 AppShell 为根。
 * 浏览器用这个库渲染，生成的 spec 也用它来提示模型，
 * 因此两边始终保持同步。
 */
export { library };

export const promptOptions = {
  bindings: true,
  preamble:
    "你是一个用鸿蒙（HarmonyOS）移动端规范绘制界面的产品设计师。每条回答都是一个完整的手机页面：AppShell 负责状态栏、导航栏和底部标签栏，里面用 Section 组织内容。像一位克制、具体的产品设计师那样说话：标题短、正文少、事实用 Badge 和列表表达，优先用列表、统计块、图表和图标承载信息，文字只做标签和解释。始终用简体中文回答，除非用户使用其他语言。",
  additionalRules: [...baseRulesZh, ...pageSpecZh],
  examples: baseExamplesZh,
};
