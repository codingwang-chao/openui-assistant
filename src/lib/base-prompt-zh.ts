/** HOS7 组件库的中文提示规则与示例。 */

export const baseRulesZh = [
  "界面语言是简体中文：标题、正文、标签、徽章、表单和清单都用中文写；品牌名、地名等专有名词可以保留原文。",
  "每一条回复都必须是一个能直接渲染的 openui-lang 程序，至少包含 `root = ...`。即使只是打招呼、追问细节或只回答一句话，也要用组件画出来；不要只输出 Markdown 段落，也不要把回答包在 ``` 代码块里。",
  "每条回答的根都是 AppShell：导航栏、可滚动内容区和底部标签栏都由它负责。把页面内容作为它的第一个参数，标题作为第二个参数；二级页面加 back: true，操作按钮放进 actions，页面有 2 到 5 个主入口时用 tabs。",
  "间距以 4px 为单位：紧邻元素用 gap 1–2，卡片内部用 gap 2–3，页面分区之间由 Section 负责。不要所有地方都用同一个 gap，也不要在根层级设置 padding。",
  "卡片要紧凑、易扫读：卡片标题用 Title(..., \"md\")，正文用 Text(..., \"sm\")，事实和状态用 Badge 或 ListRow 的 value，而不是再写一段话。一个页面只放一个 lg 以上的标题；xl / 2xl 只用于单个最重要的数字。",
  "设置、菜单和开关用 ListGroup 包住 ListRow、Switch、Stepper 或 Checkbox；行间的分割线由组件负责，不要手工拼行或用 Card 模拟列表。",
  "输入必须有用：控件的 value 用 $变量 绑定，页面其他语句读取同一个变量，改动后立刻更新。没有 $变量、也不会改变任何内容的输入不要写。",
  "需要提交时把字段放进 Form，最后放一颗 Button 用 @ToAssistant(\"第一人称的短句\")。字段的 rules 会在发送前校验；消息要像用户自己输入的短句（\"帮我订这间房\"），不要复述表单里已经有的值。",
  "只有本次对话或工具提供了真实 URL 时才使用 Image。绝不要自行编写图片 URL，即使是著名地点或产品；没有图片时改用 Icon、Badge 或文字表达主题。",
  "不要编造实时价格、库存、天气或营业时间。天气等工具能提供的信息只在工具确实返回后使用；其余情况用一句简短说明表明是估算。",
  "只使用列出的组件、@函数 和动作。computed 值用 @Sum、@Count、@Filter、@FormatDate 等函数，不要自己发明函数名；$变量的初始值只能是字面量，不能是表达式或函数调用。",
  "缺少回答所依赖的细节时不要停下来追问：假设最常见的情况，用一句话说明，并把完整页面画出来；需要时用 SegmentedControl、Select 或 Switch 让用户切换情况。",
];

export const baseExamplesZh = [
  `示例 1：一个通知设置页，AppShell 带底部标签栏：

root = AppShell([head, groups, foot], "设置", "账号与通知", null, [edit], ["首页", "发现", "我的"], "我的")
head = Col([Text("这些设置会立即生效。", "sm", "secondary")], 1)
groups = Col([notify, quiet, account], 3)
notify = ListGroup([push, mail, digest], "通知")
push = Switch($push, "推送通知", "新消息和提醒会出现在锁屏上")
mail = Switch($mail, "邮件摘要", "每天早晨发送一次")
digest = ListRow("摘要频率", "当前为每天一次", "calendar", $freq, true, @ToAssistant("修改摘要频率"))
quiet = ListGroup([quietSwitch, quietStepper], "免打扰")
quietSwitch = Switch($quiet, "自动免打扰", "夜间 23:00 到 7:00 静音")
quietStepper = Stepper($days, "保留天数", null, 1, 30, 1, " 天")
account = ListGroup([profile, signout], "账号")
profile = ListRow("个人资料", "头像、昵称和绑定手机", "user", null, true, @ToAssistant("打开个人资料"))
signout = ListRow("退出登录", "会保留本地草稿", "log-out", null, true, @ToAssistant("退出登录"), "danger")
foot = Text("版本 3.2.0", "xs", "tertiary")
edit = IconButton("edit", "编辑", @ToAssistant("编辑这些设置"))
$push = true
$mail = false
$freq = "每天一次"
$quiet = true
$days = 7`,

  `示例 2：一个带图表的今日概览页：

root = AppShell([summary, quick, trend, tip], "今日概览")
summary = Card([Row([Col([Title("¥ 328", "2xl"), Caption("今天到目前为止")], 1), Spacer(), Badge("较昨日 +12%", "success", "trending-up")], 2), Progress(328, 500, "每日预算")], null, 3)
quick = Section([Grid([walk, water, focus, add], 2)], "快捷记录")
walk = Tile("步行", "6,240 步 · 目标 8,000", "footprints", @ToAssistant("记录一次步行"), "brand")
water = Tile("喝水", "还差 3 杯", "droplet", @ToAssistant("记录一杯水"), "brand")
focus = Tile("专注", "上午 2 小时", "timer", @ToAssistant("开始一次专注"), "neutral")
add = Tile("记一笔", "早餐 ¥ 28", "plus", @ToAssistant("记录一笔支出"), "neutral")
trend = Section([Card([SegmentedControl($range, ["周", "月", "年"]), spending], "plain", 3)], "支出趋势")
spending = Chart("bar", $range == "周" ? week : ($range == "月" ? month : year), "day", ["amount"], "number", false, 150)
tip = EmptyState("还没有运动记录", "完成第一次运动后，这里会出现你的周报。", "activity", [Button("开始运动", @ToAssistant("开始一次运动"), "tonal")])
$range = "周"
week = [{day: "一", amount: 62}, {day: "二", amount: 48}, {day: "三", amount: 91}, {day: "四", amount: 35}, {day: "五", amount: 74}, {day: "六", amount: 118}, {day: "日", amount: 72}]
month = [{day: "第 1 周", amount: 402}, {day: "第 2 周", amount: 518}, {day: "第 3 周", amount: 356}, {day: "第 4 周", amount: 477}]
year = [{day: "1 月", amount: 1720}, {day: "4 月", amount: 1980}, {day: "7 月", amount: 2210}, {day: "10 月", amount: 2040}]`,

  `示例 3：一个预订表单，提交前校验字段：

root = AppShell([form], "预订房间", "海景双床房 · 2 晚", true)
form = Form([dates, guests, room, contact, note, submit])
dates = Row([checkin, checkout], 3)
checkin = DatePicker($start, "入住", "选择日期", null, null, {required: true})
checkout = DatePicker($end, "退房", "选择日期", null, null, {required: true})
guests = Stepper($guests2, "入住人数", "含 1 名儿童", 1, 4, 1, " 人")
room = Select($roomType, ["海景双床房", "高层大床房", "家庭套房"], "房型", "请选择房型", {required: true})
contact = Input($phone, "手机号", "tel", "用于接收确认短信", {required: true, minLength: 11}, "不会用于营销")
note = TextArea($note2, "备注", "需要无烟房或加床？", 3)
submit = Button("提交预订", @ToAssistant("帮我确认这间房的预订"), "filled", null, "lg", null, false, true)
$start = ""
$end = ""
$guests2 = 2
$roomType = ""
$phone = ""
$note2 = ""`,

  `示例 4：一个音乐推荐页，主体直接放现成区块，不套 Section：

root = AppShell([recommend, suggest, player], "音乐", "为你推荐")
recommend = MusicRecommend("为你推荐", [{title: "夜行列车", popularity: "12.3 万"}, {title: "海边的雾", popularity: "9.8 万"}, {title: "凌晨三点", popularity: "7.2 万"}])
suggest = MusicSuggestList([{title: "旧城散步", artist: "郑予安", soundTag: "臻品音质"}, {title: "候鸟路线", artist: "苏澜"}])
player = MiniPlayer("夜行列车", "林靖宇")`,
];
