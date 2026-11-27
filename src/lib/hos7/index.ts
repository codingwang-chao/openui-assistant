/**
 * HOS7 —— 按鸿蒙（HarmonyOS）移动端规范设计的 OpenUI 组件库。
 *
 * 浏览器用这个库渲染回答，`npm run generate` 用它生成 system prompt，
 * 因此模型看到的组件、分组和说明与真正渲染的组件始终一致。
 *
 * 组件按 6 组组织：页面结构、布局、文本、交互与表单、媒体与图表、
 * 反馈与浮层。`AppShell` 是根：状态栏、导航栏、底部标签栏和可滚动
 * 内容区都由它提供。
 *
 * 另有 design-system 归档的 42 个现成 Block（`.ds-scope` 作用域），
 * 分成 3 组注册在最后，用来直接复刻音乐、影视、榜单这类完整区块。
 */
import { createLibrary } from "@openuidev/react-lang";

import { dsComponentGroups, dsComponents } from "../ds";
import { functions } from "./functions/index.mjs";

import {
  Badge,
  Box,
  Caption,
  Card,
  Carousel,
  Col,
  Divider,
  Grid,
  Label,
  ListGroup,
  ListRow,
  Row,
  Section,
  Spacer,
  Text,
  Title,
  AppShell,
} from "./layout";
import {
  Button,
  Checkbox,
  DatePicker,
  Form,
  IconButton,
  Input,
  Pressable,
  RadioGroup,
  SearchBar,
  SegmentedControl,
  Select,
  Slider,
  Stepper,
  Switch,
  TextArea,
  Tile,
} from "./controls";
import { Avatar, Chart, Icon, Image } from "./media";
import { EmptyState, Progress, Sheet } from "./feedback";

/** 纯函数（@Sum、@FormatDate、@Filter 等）来自 ./functions 的本地副本。 */

export const componentGroups = [
  {
    name: "页面结构",
    components: ["AppShell", "Section", "ListGroup", "ListRow"],
    notes: [
      "- 每条回答的根都是 AppShell(...)；它负责状态栏、导航栏、底部标签栏和可滚动内容区。把页面内容直接放进它的 children。",
      "- AppShell 有标题时显示导航栏，省略 title 就是沉浸式页面；back 用于二级页面，actions 放 IconButton。页面底部有 2 到 5 个入口时用 tabs，并把当前入口写进 activeTab。",
      "- 页面用 2 到 4 个 Section 组织，Section 只有 title，是一句短标题（例如 \"今日安排\"）；标题行固定 48px 高。不要在 Section 上写 action 或 description，也不要在标题下先放 Caption 或说明文字充当副标题。Section 标题已经说明内容时，紧跟的 ListGroup 不要再写 title，否则会出现两层标题。",
      "- 设置、菜单和开关用 ListGroup 包住若干 ListRow / Switch / Stepper / Checkbox，不要手工拼行。ListGroup 只放列表行，Progress、Chart、Card 这类非列表内容要放在外面的 Card 或单独 Section。",
    ],
  },
  {
    name: "布局",
    components: ["Col", "Row", "Box", "Grid", "Carousel", "Card", "Divider", "Spacer"],
    notes: [
      "- gap 与 padding 以 4px 为单位：gap 2 = 8px，gap 3 = 12px。Length 是 px 数字或 \"100%\" 之类的 CSS 长度。",
      "- 页面已经是 16px 页边距，Section 已经提供块间距，所以根层级不要再套额外 padding。",
      "- Card 是 20px 圆角的白色内容卡，默认 16px 内边距（官方 CardContent 的内容内缩）；直接放 ListGroup 时自动贴边，传 padding 0 也可让内容贴边。tinted 用浅填充表示次级信息，outline 只留描边。卡片内块间距用 gap 2–3。",
      "- Grid 默认 2 列，用于并排卡片、2×2 快捷入口；Carousel 的 itemWidth 默认 240px，用于横向推荐。",
      "- Row 的子项垂直居中；两端对齐用 justify: \"between\"。Spacer 放在 Row 里推开左右两组内容。",
    ],
  },
  {
    name: "文本",
    components: ["Title", "Text", "Caption", "Label", "Badge"],
    notes: [
      "- 页面主标题最多一个，用 Title(..., \"lg\")；卡片标题用 \"md\"；只有最重要的单个数字才用 \"xl\" 或 \"2xl\"。",
      "- 正文用 Text，支持 **粗体** 和 `代码`；次要说明用 Caption。Text 的 text 也可以是由字符串与 Icon 混合组成的列表。",
      "- 事实和状态用 Badge，不要用 Button 伪装成标签。tone 是 neutral / brand / success / warning / danger。",
      "- 概览数字不要做成大号数字宫格：放进 ListGroup + ListRow 的 value，或用 Card 里的两行 ListRow 承载。",
    ],
  },
  {
    name: "交互与表单",
    components: [
      "Button",
      "IconButton",
      "Pressable",
      "Tile",
      "Input",
      "TextArea",
      "Select",
      "SearchBar",
      "Switch",
      "Stepper",
      "Checkbox",
      "RadioGroup",
      "SegmentedControl",
      "Slider",
      "DatePicker",
      "Form",
    ],
    notes: [
      "- 输入的 value 用 $变量 绑定，页面其他语句会跟着更新。没有 $变量 的输入等于死控件，不要写。",
      "- Select 是胶囊下拉，适合 5 个以上选项；2 到 4 个短选项用 SegmentedControl 或 RadioGroup 的 pills；日期用 DatePicker，不要用 Input 让用户手打日期。",
      "- 需要提交时把字段放进 Form，最后一颗 Button 用 @ToAssistant(\"……\")。字段的 rules 会在发送前校验，错误显示在字段下方。",
      "- rules 形如 {required: true, email: true, minLength: 2}；只有放进 Form 的字段才需要 rules。Switch 和 Checkbox 只接受 required。",
      "- Switch、Stepper、Checkbox 直接放进 ListGroup 就会变成 56px 的设置行；不要自己画开关。",
      "- SegmentedControl 是视图切换，不进 Form，也没有 rules。",
    ],
  },
  {
    name: "媒体与图表",
    components: ["Image", "Avatar", "Icon", "Chart"],
    notes: [
      "- 只有本次对话或工具给出了真实 URL 时才用 Image。绝不要自行编写图片 URL；没有图片时用 Icon 或 Badge 表达主题。",
      "- Icon 的 name 是 lucide 图标名（clock、map-pin、heart、trending-up 等）；也可以放进 Text 的行内列表。",
      "- Chart 的 data 是行对象数组：x 指定横轴字段，series 指定数值字段。柱状、折线、面积、饼图、环图和散点都支持；数值不要超过 12 行。",
    ],
  },
  {
    name: "反馈与浮层",
    components: ["Progress", "EmptyState", "Sheet"],
    notes: [
      "- Progress 用于完成度和用量，value / max 一起给出，例如 Progress(64, 100, \"本月目标\")。",
      "- 列表为空、没有结果或任务完成时用 EmptyState，配一个图标、标题和一句说明。",
      "- Sheet 是底部半模态，默认打开；一次只放一个，内容要短，适合筛选和确认，不要用它承载页面的主要内容。",
    ],
  },
  ...dsComponentGroups,
];

export const library = createLibrary({
  id: "hos7",
  root: "AppShell",
  components: [
    AppShell,
    Section,
    ListGroup,
    ListRow,

    Col,
    Row,
    Box,
    Grid,
    Carousel,
    Card,
    Divider,
    Spacer,

    Title,
    Text,
    Caption,
    Label,
    Badge,

    Button,
    IconButton,
    Pressable,
    Tile,
    Input,
    TextArea,
    Select,
    SearchBar,
    Switch,
    Stepper,
    Checkbox,
    RadioGroup,
    SegmentedControl,
    Slider,
    DatePicker,
    Form,

    Image,
    Avatar,
    Icon,
    Chart,

    Progress,
    EmptyState,
    Sheet,

    ...dsComponents,
  ],
  functions,
  componentGroups,
});
