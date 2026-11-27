# design-system（归档）

从 `C:\workspace\design-system` 复制过来的一套基于 Harmony 设计语言的组件库与 Block。42 个 Block 已经全部接进 OpenUI Lang（见 `src/lib/ds/`），模型可以直接生成这些现成区块；组件库本体仍然只在本目录内使用。

以前的版本只搬了 Block 源码，依赖缺失、跑不起来。现在把 Block 依赖的组件库、容器、token 和资源一起补齐，已经可以真实渲染。

## 来源

| 项 | 值 |
| --- | --- |
| 来源仓库 | `C:\workspace\design-system`（`package.json` name `designSystem`，version `0.0.0`） |
| 来源目录 | `src/blocks`、`src/blocks-specs`、`src/components`、`src/container-components`、`src/lib`、`src/styles`，以及被引用的 `src/assets`、`src/pages/**/assets` |
| 复制日期 | 2026-11-26 |
| 规模 | 673 个文件，约 26.6 MB |

## 目录

```
src/registry/design-system/
├── blocks/                42 个 Block（tsx + css + 被引用的 assets）
├── blocks-specs/          31 个 md + blocks.json
├── components/            元件库：Container / Controls / Input / Navigation / Publis / Selection / Views
├── container-components/  ListContainer / GridContainer / NavigationContainer
├── lib/                   cn() 与 code2design 辅助
├── styles/                global.css（Harmony token + hm-material）、tokens-scoped.css、字体 fallback、scope.css
├── assets/                HMSymbol 字体与少量图标
├── pages/                 只有 services-categories 的 9 张封面（movie-grid-card 引用）
└── README.md
```

| 目录 | 文件数 | 大小 |
| --- | --- | --- |
| blocks | 206 | 22.0 MB |
| blocks-specs | 32 | 221 KB |
| components | 403 | 1.5 MB |
| container-components | 9 | 4 KB |
| lib | 2 | 1 KB |
| styles | 4 | 157 KB |
| assets | 8 | 1.8 MB |
| pages | 9 | 1.1 MB |

Block 的体积几乎全在演示图片上（62 张 PNG 共 23 MB，其中 `top-banner-2`、`recommended-new-games`、`top-banner` 的背景图各占 1–5 MB）。这些图片是 Block 实现的一部分（`*.tsx` 直接 import），删掉就渲染不出原样。

## 没复制的东西

| 内容 | 原因 |
| --- | --- |
| `*.stories.tsx`、`*.test.tsx` | 依赖 Storybook / Vitest，本项目没有对应环境 |
| 未被引用的组件、页面与图片 | 只按 import 闭包拷贝，避免把整个 `src/pages` 和 24 MB 图库搬进来 |

## 对源码做的改动

只做了让它在 Next.js 里能解析、能通过类型检查的必要改动：

1. **别名改写**：`@/components/`、`@/container-components/`、`@/lib/`、`@/styles/`、`@/assets/`、`@/pages/`、`@/blocks/` 全部指向 `@/registry/design-system/...`（143 个文件）。
2. **图片导入归一化**：原项目是 Vite，`import cover from "./x.png"` 的类型是 `string`；Next 里是 `StaticImageData`。63 处图片导入改成先取 `src`：
   ```ts
   import coverAsset from "./x.png"
   const cover = (coverAsset as unknown as { src: string }).src
   ```
   `ranking-hotlist-topbanner` 的 `chart-mask.svg` 也按同样方式处理。
3. **文件名大小写**：源仓库里有 `checkbox.css` 而导入写 `./CheckBox.css`，在 Windows 上复制会互相覆盖。以源仓库的真实名字为准修正了 15 个文件。
4. **CSS 外部依赖**：`styles/global.css` 删掉了 `@import "tw-animate-css"`、`@import "shadcn/tailwind.css"`、`@import "@fontsource-variable/geist"` 和三条 `@tailwind` 指令，`@apply border-border` / `@apply bg-background text-foreground` 换成等价普通声明；`harmony-heiti-fallback.css` 删掉了两条 `@fontsource/noto-sans-sc` 导入，只保留 `local()` 的字体映射。
5. **一处非法嵌套**：`recommended-new-books` 把 `<Divider>`（`div`）放在 `<p>` 里，浏览器会自动拆标签，造成 hydration 警告。把那个 `<p>` 改成 `<div>`，class 不变，视觉不变。

没有装新依赖：`clsx`、`tailwind-merge`、`class-variance-authority` 本仓库已有，HMSymbol 字体（`assets/hmsymbol/HMSymbolVF.ttf`）已随目录带过来。

## 怎么渲染

Block `import` 自己的 CSS，但 token 在 `styles/global.css`。这份 token 已经自动转成作用域版 `styles/tokens-scoped.css`（`:root` → `.ds-scope`），由 `src/app/layout.tsx` 全局引入，不会覆盖 HOS7 的 `--background` / `--foreground`。

最小用法：

```tsx
import "@/registry/design-system/styles/harmony-heiti-fallback.css";
import "@/registry/design-system/styles/tokens-scoped.css";
import "@/registry/design-system/styles/scope.css";

import { List } from "@/registry/design-system/blocks/list";

export default function Page() {
  return (
    <div className="ds-scope">
      <List variant="grouped" subtitle="账号与安全" items={[{ title: "华为账号", type: "navigate" }]} />
    </div>
  );
}
```

`tokens-scoped.css` 是从 `styles/global.css` 生成的，不要手改。改了 `global.css` 后运行：

```bash
npm run generate:tokens
```

脚本在 `scripts/make-tokens-scoped.mjs`。

## 和 HOS7 registry 的关系

这是两套独立的实现，不要混用：

| | `src/registry/hos7` | `src/registry/design-system` |
| --- | --- | --- |
| 用途 | 生成页面时的官方组件 | 42 个现成页面区块 |
| token | `--text-*`、`--harmony-*`（自有阶梯） | `--harmony-*`（Pixso 生成，作用域内） |
| 图标 | HM Symbol 名字 → lucide | HM Symbol 字体（`HMSymbolVF.ttf`） |
| 是否接进 Lang | 是 | 是（`src/lib/ds/`，3 个分组） |

## 怎么接进 Lang

`src/lib/ds/blocks.tsx` 给 42 个 Block 各写了一个 `defineComponent`，统一英文 prop 词汇，内部再映射到 Block 原本的中文 props；外面包 `.ds-scope`，只吃 design-system 的 Harmony token。

- 42 个组件分 3 组：现成内容区块、影音与推荐区块、榜单/筛选与工具区块，追加到 `src/lib/hos7/index.ts` 的 `createLibrary`。
- 宽度按原稿分三类：328 直接放；360 用 `.ds-block--bleed` 抵消 AppShell 的 16px 页边距；656 的 `ArtistResultCard` 用 `.ds-block--scaled` 缩到 0.5。
- 默认深色、但根节点没有背景的区块（`FilterChips`、`BookPreview`、`NewBooks`、`MovieReview`、`TodayMovies`）用 `.ds-block--dark` 铺深色底，否则白字会消失在 HOS7 浅色页面里。
- `RankingBanner` 自带状态栏和标题栏，放进 AppShell 会重复，用 `.ds-block--nochrome` 隐藏它自己的 chrome。
- `MusicRecommend` 原稿 428px 宽，在负边距容器里改成 100%（360px），靠内部横滑看第三张。
- 参数顺序统一成「标题（可选）→ 数据数组 → 其他可选参数」，没有标题的 Block 数据数组放第一位。模型习惯按 `(标题, 数组)` 写，可选参数夹在中间会错位成 `parser/type-mismatch`。
- `MusicRecommend` 没给封面时按顺序回退到原稿的 `music1/2/3.png`，否则只剩一块深灰空框；`MusicResultList` 的会员徽章从固定 24px 放宽成自适应宽度，长文案不再压住歌名。

**代价**：组件数从 41 增加到 83，`spec.json` 从约 118 KB 增到约 185 KB。prompt 变长，模型选组件的准确率可能下降。所以这 3 组的说明里明确要求「一个页面选 1 到 3 个 Block」，并且不要和 HOS7 组件逐像素混搭。

## Block 清单

| Block | 配套 spec |
| --- | --- |
| artist-search-result-card | artist-search-result-card.md |
| big-image-card | big-image-card.md |
| big-image-card-two-column-normal | big-image-card-two-column-normal.md |
| big-image-card-two-column-rating | big-image-card-two-column-rating.md |
| common-services | — |
| feedback-card | — |
| filter-chips | — |
| filter-complete | — |
| filter-list | filter-list.md |
| floating-sheet-semi-modal | floating-sheet-semi-modal.md |
| floating-toggle-filter | floating-toggle-filter.md |
| identity-card | — |
| list | list.md |
| mini-player | — |
| movie-grid-card | — |
| music-recommended | music-recommended.md |
| music-search-completed-result-list | music-search-completed-result-list.md |
| music-search-history | music-search-history.md |
| music-searching-result-list | music-searching-result-list.md |
| my-game-review | my-game-review.md |
| my-movie-review | my-movie-review.md |
| new-book-preview | new-book-preview.md |
| playlist-section-card | — |
| quick-entry-card | — |
| ranking-categories | ranking-categories.md |
| ranking-chipstab-phone | ranking-chipstab-phone.md |
| ranking-hotlist-topbanner | ranking-hotlist-topbanner.md |
| ranking-list | ranking-list.md |
| ranking-topbanner | ranking-topbanner.md |
| rating-card | rating-card.md |
| rating-card-detailed | rating-card-detailed.md |
| recently-watching-grid-card | recently-watching-grid-card.md |
| recommended-new-books | recommended-new-books.md |
| recommended-new-games | recommended-new-games.md |
| scroll-list | scroll-list.md |
| service-list-card | — |
| three-column-layout | three-column-layout.md |
| today-movie-list | today-movie-list.md |
| top-banner | top-banner.md |
| top-banner-2 | top-banner-2.md |
| top-songs | top-songs.md |
| two-column-layout | — |

`blocks-specs/blocks.json` 是 design-system 的 Block 索引，除了上面 42 个目录，还登记了 `src/pages` 下的几个页面模板（`mobile-phone-shell-template` 等），那些没有复制过来。

31 个 spec 对应 31 个 block，其余 11 个 block 源仓库本来就没有写 spec：`common-services`、`feedback-card`、`filter-chips`、`filter-complete`、`identity-card`、`mini-player`、`movie-grid-card`、`playlist-section-card`、`quick-entry-card`、`service-list-card`、`two-column-layout`。

`ranking-list`、`three-column-layout` 两个 block 在源仓库里**本身就没有 `index.ts`**，只有 `.tsx` / `.css` / `.json` / `.stories.tsx`，所以这里也没有。要引用它们得直接指向组件文件，而不是目录。

## 校验

- `npm run typecheck`、`npm run lint`、`npm run build` 均通过（本目录也纳入类型检查，只有 lint 被忽略，因为不想按本仓库规则重排第三方代码）；
- 42 个 Block 都通过真实的 `<Renderer response={...} library={library} />` 渲染过：榜单、音乐、阅读三页，控制台 0 错误；
- HMSymbol 字体生效（图标不是空白方块），两种列表变体与开关/箭头/分隔线正常。
