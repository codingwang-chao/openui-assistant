/**
 * HOS7 的基础页面规范。
 *
 * 只有这一份，不按页面类型拆模板。所有页面共用：怎么分块、信息怎么承载、
 * 什么时候用列表。组件自身的用法写在 `src/lib/hos7/index.ts` 的 notes 里，
 * 通用行为（语言、必须返回 Lang、不要编造实时数据）留在 `base-prompt-zh.ts`。
 */
export const pageSpecZh = [
  "页面内容用 2 到 4 个 Section 组织，Section 的 title 是一句短标题。不要在页面最外层再套 Col 来堆所有内容，也不要在块之间写长段落。",
  "概览或对比指标用 Grid([Stat, ...], 2–3)，不要把几个 Title(\"...\", \"2xl\") 塞进 Row 里手搓；并排的数值必须能在一行内读完。",
  "每个 Section 至少有一个非文字元素：ListGroup/ListRow、Chart、Tile、Stat、Badge、Icon 或 Progress；不要连续两个 Section 都是纯文字。",
  "日程、步骤、时间线用 ListGroup + ListRow：标题写日期或阶段，说明写地点，value 写时间；不要写成段落。",
];
