/**
 * HOS7 的基础页面规范。
 *
 * 只有这一份，不按页面类型拆模板。所有页面共用：怎么分块、信息怎么承载、
 * 什么时候用列表。组件自身的用法写在 `src/lib/hos7/index.ts` 的 notes 里，
 * 通用行为（语言、必须返回 Lang、不要编造实时数据）留在 `base-prompt-zh.ts`。
 */
export const pageSpecZh = [
  "页面内容用 2 到 4 个 Section 组织，Section 的 title 是一句短标题。不要在页面最外层再套 Col 来堆所有内容，也不要在块之间写长段落。",
  "Section 只有标题，标题下面不要再放 Caption、Text 或段落充当副标题；需要补充说明时，把说明放进 Card 或 ListGroup 内部，或者放到列表末尾。",
  "Section 的标题已经说明内容时，紧跟它的 ListGroup 不要再写 title；需要按日期或类型分组时，把日期或类型直接写进 Section 的 title，避免出现两层标题。",
  "概览或对比数字不要做大号数字宫格：放进 ListGroup + ListRow 的 value，或用 Card 里的两行 ListRow 承载；不要把几个 Title(\"...\", \"2xl\") 塞进 Row 里手搓。",
  "进度条、图表、卡片这类非列表内容不要塞进 ListGroup：ListGroup 的卡片没有内边距，只有 ListRow 自带缩进，放进去会贴到卡片边缘。把它们放进外面的 Card 或单独一个 Section。",
  "每个 Section 至少有一个非文字元素：ListGroup/ListRow、Chart、Tile、Badge、Icon 或 Progress；不要连续两个 Section 都是纯文字。",
  "日程、步骤、时间线用 ListGroup + ListRow：标题写日期或阶段，说明写地点，value 写时间；不要写成段落。",
  "现成区块（Block）不走上面那套 Section 规则：它们本身就是一整块带标题和间距的页面片段，直接放进 AppShell 的 children，不要再包 Section、Row、Grid 或 Card。",
  "当用户要的页面正好落在下面这些类型里，先用整块 Block，不要用 Section + Card 手搓同类内容：音乐推荐页用 MusicRecommend 开头，中间用 MusicSuggestList 或 MusicResultList 列歌，末尾放 MiniPlayer；歌单和搜索历史用 PlaylistCard、MusicHistory；影视和游戏用 TodayMovies、MovieGrid、MovieReview、GameReview；阅读用 BookPreview、NewBooks、ReadingBanner；榜单用 RankingBanner 或 HotlistBanner 开头，接 RankTabs 或 FilterChips，再接 RankingList；筛选页用 FilterChips、FilterSummary、FilterList、FilterToggles；服务宫格、设置和个人中心用 ServiceGrid、SettingsList、ProfileCard。",
  "TopSongs、FilterSummary、MiniPlayer 这类是页面里的「小卡」，不能单独撑起整页：TopSongs 只在页面已经有推荐或歌单时补一个榜单，MiniPlayer 只放在页面末尾。整页至少要有两个有内容的区块，或者一个 Block 加两三段 HOS7 内容。",
  "Block 只承担最典型的那一块，页面还有别的内容时，剩下部分再用 HOS7 组件补，一个页面总共 1 到 3 个 Block，不要整页堆满。",
  "列表型 Block 的参数顺序统一是「标题（可选）、数据数组、其他可选参数」；没有标题的 Block 第一个参数就直接是数据数组。按签名写，不要把可选参数插在标题和数据数组中间。",
];
