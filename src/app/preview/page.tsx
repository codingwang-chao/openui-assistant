"use client";

// 临时预览页：只用于本地截图核对浮动标题栏，核对完删除。
import { Renderer } from "@openuidev/react-lang";

import { library } from "@/lib/library";

const program = `root = AppShell([hero, listSec, tipSec], "投资心得", "记录你的思考与复盘", false, [help])
hero = Card([Row([Col([Title("本月收益", "xl"), Caption("截至 11 月 26 日")], 1), Spacer(), Badge("+8.4%", "success", "trending-up")], 2)], "tinted", 3)
listSec = Section([list], "最近的复盘")
list = ListGroup([r1, r2, r3, r4, r5], "5 条记录")
r1 = ListRow("为什么拿住了一只下跌的股票", "10 月 28 日 · 4 分钟", "file-text", "已复盘")
r2 = ListRow("追高买入的教训", "10 月 21 日 · 6 分钟", "trending-up", "已复盘")
r3 = ListRow("仓位管理比选股更重要", "10 月 14 日 · 3 分钟", "wallet")
r4 = ListRow("红利指数的持有逻辑", "10 月 7 日 · 5 分钟", "receipt")
r5 = ListRow("复盘模板：三问三答", "9 月 30 日 · 8 分钟", "list-checks")
tipSec = Section([tip], "一个提醒")
tip = Card([Row([Icon("alert-circle", "md"), Col([Text("**写完之后隔一周再看**", "sm"), Caption("当时的情绪会退场，剩下的才是判断")], 1)], 2)], "outline", 2)
help = IconButton("help-circle", "帮助")
`;

export default function PreviewPage() {
  return (
    <main style={{ padding: 24, background: "#f2f3f5", minHeight: "100vh" }}>
      <Renderer response={program} library={library} isStreaming={false} />
    </main>
  );
}
