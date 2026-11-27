这是一个使用 [`openui-cli`](https://openui.com/docs/chat/quick-start) 引导创建的 [OpenUI](https://openui.com) Cloud 项目。

## OpenUI：面向编程 Agent 的指南

本项目基于 [OpenUI](https://www.openui.com) 构建。在修改之前，请先阅读 [AGENTS.md](AGENTS.md)，它是 OpenUI 面向编程 Agent 的指南。

## 环境配置

模型调用走 `.env` 里的 `GENUI_LLM_*`，指向任意 OpenAI 兼容的 chat completions
端点：

- `GENUI_LLM_BASE_URL` + `GENUI_LLM_PATH` — 完整的 completions URL。
- `GENUI_LLM_API_KEY` — 该端点的密钥。
- `GENUI_LLM_MODEL` — 模型 id，必须与 `src/lib/models.tsx` 中的 `DEFAULT_MODEL` 一致。
- `GENUI_LLM_THINKING` — `disabled`（默认）时发送 `thinking.type=disabled`，避免推理 token 占用回复。

`THESYS_API_KEY` 是可选的，只有要把对话历史存到 OpenUI Cloud 时才需要
（同时需要 `DEMO_USER_ID` 和 `APP_ID`）。留空则对话只存在内存里，刷新即丢失。

## 快速开始

先安装依赖，然后启动开发服务器：

Vercel Eve 脚手架请使用 Node.js 24。

```bash
pnpm install
pnpm dev
```

如果项目使用 npm，请改用 `npm install` 和 `npm run dev`。

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 即可查看结果。

你可以通过修改 `src/app/api/chat/route.ts` 来开始编辑页面，并通过添加 system prompt 或工具来改进你的 agent。
LangGraph 脚手架则把实现放在 `src/agent.ts` 中。

## 智能 UI 回答

`src/lib/library.ts` 从 `src/lib/hos7` 重新导出 `library` 和 `promptOptions`。
回答以 `AppShell` 开头，里面用 `Section`、`ListGroup`、`Card`、`Chart`、`Form`
等 HOS7 组件组织页面。组件库按 9 组注册：页面结构、布局、文本、交互与表单、
媒体与图表、反馈与浮层，以及 design-system 的 3 组现成区块，共 82 个组件。

`npm run generate` 会先执行 `openui generate src/lib/library.ts --spec --out src/generated/spec.json`，
再运行 `node scripts/localize-spec.mjs` 把组件、分组说明和内置函数的英文介绍替换为中文。
它会在 `npm run dev` 之前自动运行。修改组件库或 prompt 选项后，
在 `npm run build` 之前也需要运行它。已提交的 spec 会作为组件库和
prompt 选项传给 `generateSystemPrompt({ library, promptOptions })`（本地生成，
不经过 OpenUI Gateway）。基础规则和示例的中文版本在 `src/lib/base-prompt-zh.ts`，
页面规范在 `src/lib/page-spec-zh.ts`；新增组件或函数时，请在
`scripts/localize-spec.mjs` 中补充对应中文描述，脚本会对未翻译的条目打印警告。

聊天仍然使用 `@openuidev/react-ui` 中的 `AgentInterface`、适配器、主题和样式。
新组件库的 `ThemeProvider` 会包裹聊天界面并接收相同的 `mode`，
因此回答既会跟随系统偏好，也会跟随页脚的浅色/深色切换。
以前使用旧组件名保存的回答无法用这个组件库渲染；请开始新的对话。

## design-system 现成区块

`src/registry/design-system/` 是从 `C:\workspace\design-system` 复制过来的 Harmony
组件库与 42 个 Block（音乐、影视、榜单、筛选、阅读等整块页面区块）。42 个 Block
已经全部接进 Lang，组件定义在 `src/lib/ds/blocks.tsx`，分组和说明在
`src/lib/ds/index.ts`。

- 每个 Block 只做一层薄绑定：英文 prop 映射到原稿的中文 prop，外面包 `.ds-scope`。
- 360px 宽的区块用负边距抵消 AppShell 的 16px 页边距；656px 的 `ArtistResultCard`
  等比缩到 0.5；`RankingBanner` 隐藏自带的重复状态栏/标题栏。
- 这些区块已经自带标题、间距和深色背景，一个页面选 1 到 3 个就够，不要和
  HOS7 组件逐像素混搭。
- 来源、体积、对源码做的 5 类兼容改动和完整 Block 清单见
  `src/registry/design-system/README.md`。

**代价**：组件数从 40 增加到 82，`src/generated/spec.json` 从约 118 KB 增到约
185 KB。prompt 变长后，模型选组件的准确率可能下降，所以每组的说明都限制了
使用场景。

## 界面语言

界面是简体中文的，`library.ts` 的 preamble 也要求模型用中文回答。`@openuidev/react-ui`
把外壳文案（`New Chat`、`Threads`、`Ask anything...` 等）写死在组件里，也没有提供
文案覆盖接口，所以这几块用库自带的 CSS 类名重建：

| 文件                             | 内容                                                     |
| -------------------------------- | -------------------------------------------------------- |
| `src/components/agent-sidebar.tsx` | 侧边栏：新对话、会话列表、重命名对话框、删除。            |
| `src/components/agent-welcome.tsx` | 空对话欢迎页：标题、居中输入框、三个起始提示卡片。        |

两者复用了 `openui-agent-*` 类名，因此布局和配色仍由 `@openuidev/react-ui` 的 CSS
决定。升级 `react-ui` 后请复核这些类名和 `src/components/cloud-chat.tsx` 里的槽位
结构。仍保留英文的地方是库内固定文案：输入框的 `aria-label="Send"`、侧边栏
折叠按钮的 `Open sidebar` / `Close sidebar` 悬浮提示，以及 `ThreadHeader` 的
分享/操作菜单。这些组件没有文案覆盖接口，而库的侧边栏开关状态放在内部 store 里
（`dist/index.mjs` 是打包后的单例），从外部重写会拿到另一个 React context，因此
只能保持原样。

## 手机壳

聊天界面保持全屏（容器宽度小于 768px 时 `AgentInterface` 会切到手机布局：顶部
`MobileHeader`、抽屉式侧边栏、底部输入框）。**每条回答里的页面**装在手机外框里：

- `AppShell` 是每个回答的根，所以外框做在 `AppShell` 外层：`src/lib/hos7/layout.tsx`
  的 `DeviceFrame` 加一圈纯 CSS 的边框和侧键（没有伪造刘海），样式在
  `hos7.css` 的「壳层」段。
- 尺寸按 iPhone 16 取整：屏幕 360 × 780（`aspect-ratio: 360 / 780`），边框 6px，
  外框 372 × 792。聊天列更窄（真机）时屏幕按比例缩小，侧键隐藏。
- 页面高度由宽度算出来，所以壳的上下留白和真机一致；内容在屏幕内滚动，一屏
  手机里就是一屏页面。

真机预览：dev server 监听 `0.0.0.0:3001`，手机连同一个 Wi-Fi 后打开
`http://<电脑局域网 IP>:3001`。Next 16 只放行 `next.config.ts` 里
`allowedDevOrigins` 列出的来源，换网络或换机器后要同步修改；Windows 防火墙
也需要允许该端口。

手机端有两处库的默认行为：`Welcome` 会隐藏桌面输入框和起始提示卡，改用底部
输入框（起始提示变成输入框上方的胶囊样式）；`react-lang` 自动挂载的 OpenUI
Inspect 浮球会正好压住发送按钮，`globals.css` 里把它隐藏了。

## 部署

在项目目录中，使用固定版本的 OpenUI CLI 部署预览环境：

```bash
pnpm run deploy
pnpm run deploy -- --prod
```

如果项目使用 npm，请把两条命令中的 `pnpm run` 替换为 `npm run`。该命令会
部署到 Vercel。除非使用 `--skip-env`，否则 `.env` / `.env.local` 中允许的密钥
（包括 `THESYS_API_KEY`）会被传给该次部署。请把它们持久化到 Vercel 项目上，
以便后续部署使用。

## 框架部署

Vercel AI SDK 脚手架是一个标准的 Next.js 应用：`streamText()` 负责编排
agent 循环和 UIMessage 流，因此整个项目都可以部署到 Vercel。

LangGraph 是默认后端。LangGraph 和 Vercel AI SDK 使用 OpenUI Cloud
Chat Completions，并在框架内部执行应用工具。这些脚手架不会挂载仅 Responses
API 支持的 provider 工具。

## 对话存储

设置 `THESYS_API_KEY` 后，浏览器会用 `/api/frontend-token` 签发的短期令牌，通过
`useOpenuiCloudStorage()` 创建和读取对话。LangGraph 的 `afterAgent` 中间件会在一次
成功运行后调用一次 `@openuidev/server/langgraph` 的 `storeLangGraphHistory`，保存完整
的本轮对话：用户消息、助手消息、工具调用和工具结果。持久化会在流结束前完成。重放的
历史记录会被排除；失败或中止的运行不会被持久化。

没有 `THESYS_API_KEY` 时，页面把 `storage` 传成 `undefined`，`AgentInterface` 退回
内存存储：对话可以正常进行，但刷新后消失。

模型路由仍会把完整历史发送给无状态的 Chat Completions。浏览器存储适配器不会
写入消息，因此每轮对话不会被保存两次。Vercel AI SDK 和 Eve 使用各自的生成路径；
这里 LangGraph 的持久化钩子不适用于那些覆盖方案。

只有在需要图专属的持久状态、中断或可恢复运行时，才添加 LangGraph checkpointer。

## 切换模型

聊天头部仍保留模型切换器，但这份配置只接一个端点，因此 `src/lib/models.tsx`
里的列表只有一个条目。选中的 id 会发送给 `/api/chat`，由该路由按同一份列表校验；
换模型时同时改 `GENUI_LLM_MODEL` 和 `MODEL_OPTIONS` 即可。如果不需要切换器，
把 `CloudChat` 里的两个 `<ModelSwitcher>` 去掉即可。

## SDK 包

- `@openuidev/lang-core` — `/api/chat` 路由使用的 `generateSystemPrompt({ library, promptOptions })`。
- `@openuidev/react-lang` — `defineComponent`、`createLibrary` 和 `<Renderer>`。
- `@openuidev/react-ui` — 聊天 UI 运行时
  （`AgentInterface`、`fetchLLM`、`ModelSwitcher`、存储/流式契约）。

开发环境下会自动提供一个 devtools 小部件。

## 了解更多

想进一步了解 OpenUI，可以查看以下资源：

- [OpenUI 文档](https://openui.com/docs) — 了解 OpenUI 的功能和 API。
- [OpenUI GitHub 仓库](https://github.com/thesysdev/openui) — 欢迎反馈和贡献！
