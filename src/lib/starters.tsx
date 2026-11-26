// 两种主题共用一个标志：吉祥物在浅色和深色背景上都清晰可见。
export const OPENUI_LOGO = "/openui-logo.svg";

// 不设置图标：起始提示会显示默认的灯泡图标。
export const STARTERS = [
  {
    displayText: "做一个今日概览页",
    prompt:
      "用鸿蒙移动端规范做一个「今日概览」页面：AppShell 做根，带底部标签栏；里面有今日支出、步数和专注时长的指标卡，一个支出趋势图（Chart），以及 2×2 的快捷记录入口（Tile）。用中文界面，直接输出可渲染的页面。",
  },
  {
    displayText: "设计一个通知设置页",
    prompt:
      "设计一个手机「通知设置」页：用 ListGroup 分组，放推送开关、邮件摘要开关、免打扰时段和摘要频率，底部有一个退出登录的危险操作。用 ListRow、Switch 和 Stepper，不要手写列表行。用中文界面。",
  },
  {
    displayText: "做一个预订表单",
    prompt:
      "做一个酒店预订表单页面：AppShell 加返回按钮，Form 里放入住/退房日期、入住人数、房型和手机号，带必填校验，最后用一颗提交按钮把表单发给助手。用中文界面，字段说明简短。",
  },
];
