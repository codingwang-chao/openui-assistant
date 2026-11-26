/**
 * 补齐 `openui generate` 生成的 spec 里仍为英文的纯函数说明。
 *
 * 组件描述的唯一来源是 `src/lib/hos7/**` 里的 `defineComponent({ description })`，
 * 本脚本不再覆盖它们，避免「改了描述却不生效」。函数说明来自 lang-core，
 * 仍然在这里翻译；未收录的新函数会保留英文并打印警告。
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const specPath = resolve(root, "src/generated/spec.json");

const functionDescriptions = {
  Append: "列表的副本，item 添加到末尾",
  Prepend: "列表的副本，item 添加到开头",
  Concat: "连接两个列表",
  Remove: "不包含 field 等于 value 的项的副本；field 为 \"\" 时比较项本身",
  RemoveAt: "不包含索引 index 处项的副本（从 0 开始；负数从末尾计算）",
  Update: "副本中 field 等于 value 的项，其 setField 被设为 setValue",
  Toggle: "缺少 item 时添加，存在时移除（字符串或数字的集合）",
  Includes: "列表包含 item，或文本包含它时为 true",
  Find: "field 等于 value 的第一项，否则为 null",
  IndexOf: "item 在列表中的索引，不存在时为 -1",
  Take: "前 n 项；n 为负数时取最后 n 项",
  Slice: "从 start 到 end（不含）的项或文本字符；负数从末尾计算",
  Unique: "按首次出现顺序去重后的项",
  Reverse: "逆序的副本",
  Range: "从 start 到 end（不含）按 step（默认 1）递增的数字，例如 @Range(0, 3) 为 [0, 1, 2]",
  Pick: "随机一项；空列表返回 null；每次都会重新抽取，因此请在 @Set 中调用",
  Shuffle: "随机顺序的副本；请在 @Set 中调用",
  Flatten: "把列表的列表展平为一个列表，例如 [[1, 2], [3]] 为 [1, 2, 3]",
  Chunk: "把列表切成每 size 项一组，例如按每 7 天一周或分页",
  Pow: "base 的 exponent 次方",
  Sqrt: "平方根；负数返回 null",
  Random:
    "从 min 到 max 的随机数（integer 为 true 时是整数，包含 max）；每次都会重新抽取，因此请在 @Set 中调用",
  Clamp: "把 number 限制在 min 和 max 之间",
  Percent: "part / total * 100，例如 @Percent(3, 4) 为 75；total 为 0 时为 0",
  Lerp: "从 a 到 b 前进比例 t 处的值",
  Allocate:
    "按权重比例拆分 total，并四舍五入到 decimals 位（默认 2），使各部分之和恰好等于 total，例如 @Allocate(100, [1, 1, 1]) 为 [33.34, 33.33, 33.33]",
  Payment:
    "在每期利率为 rate 百分比的情况下，分 periods 期偿还 principal 的每期还款额，例如年利率 6% 的 30 年贷款：@Payment(300000, 6 / 12, 360)",
  Convert:
    "把 value 从一个单位转换为另一个单位：mm cm m km in ft yd mi；mg g kg oz lb st；ml l tsp tbsp floz cup pt qt gal（美制）；m/s km/h mph kn；m2 km2 ft2 ha acre；c f k",
  Format:
    "把数字格式化为文本：\"number\" 12,345.6，\"currency\" $12,345.68（currency 是如 \"EUR\" 的代码），\"percent\" 45 -> 45%，\"compact\" 1.2M（带货币时为 $1.2M）",
  Join: "用 sep（默认 \", \"）把各项（或其 field）连接成文本，跳过 null",
  Plural:
    "数量加单词：@Plural(1, \"guest\") 为 \"1 guest\"，3 得到 \"3 guests\"；plural 默认为 word + \"s\"",
  Pad: "用 char（默认 \"0\"）把 value 的开头填充到 length，例如 7 -> \"07\"",
  Upper: "转为大写的文本",
  Lower: "转为小写的文本",
  Trim: "去掉首尾空格后的文本",
  Capitalize: "每个单词首字母大写，例如 \"new york\" 为 \"New York\"",
  Split:
    "按 sep（默认 \",\"）拆分文本得到的列表，每项会去除空格，空项被丢弃，例如 @Split(\"a, b,,c\") 为 [\"a\", \"b\", \"c\"]",
  Replace: "把文本中每个 find 替换为 replacement",
  Duration:
    "把秒数格式化为文本：\"short\" 1h 20m、4m 05s、45s（默认）；\"clock\" 1:20:00、4:05",
  Default:
    "value，或当 value 为 null、\"\" 或不是数字时使用 fallback，例如空的数字输入：@Default($weight, 0)",
  MixColor:
    "在两种十六进制颜色之间按比例 t 取色，例如 @MixColor(\"#ffffff\", \"#0285ff\", 0.5)，用于热力图或浅色填充",
  Now: "当前日期和时间，ISO 字符串",
  Today: "查看者时区中的今天日期，格式为 \"YYYY-MM-DD\"",
  FormatDate:
    "把日期格式化为文本：\"date\" Oct 9, 2026（默认），\"short\" Oct 9，\"long\" Friday, October 9, 2026，\"weekday\" Fri，\"month\" Oct 2026，\"time\" 9:30 PM，\"datetime\"，\"iso\" 2026-10-09。日期可以是 \"YYYY-MM-DD\"、ISO 或时间戳；\"time\" 和 \"datetime\" 需要时间戳或 ISO 日期时间，因为纯日期没有时间",
  AddDays: "days 天后的日期（负数表示更早），格式为 \"YYYY-MM-DD\"",
  AddMonths:
    "months 个月后的日期（负数表示更早），保持在当月范围内（1 月 31 日 + 1 为 2 月 28 日），格式为 \"YYYY-MM-DD\"；12 个月为一年",
  DaysBetween: "两个日期之间的日历天数（to 更早时为负数）",
  MonthsBetween:
    "两个日期之间的整月数（to 更早时为负数）；@Floor(@MonthsBetween(birthday, @Today()) / 12) 可得到年龄",
  StartOf: "日期所在 \"week\"（周一）、\"month\" 或 \"year\" 的第一天，格式为 \"YYYY-MM-DD\"",
  GroupBy:
    "每个不同 key 一行，按首次出现顺序；value 是 field 的 agg（默认 \"sum\"），没有 field 时为行数",
  Pivot:
    "每个 rowKey 值一行，放在 key 下，每个 colKey 值一列，值为 field 的 agg，用于堆叠或分组图表",
  Top: "field 最大的 n 行（\"asc\" 时为最小）",
  Between:
    "field 在 min 到 max 之间（含两端）的行；比较数字、按天比较日期（\"YYYY-MM-DD\"、ISO 或时间戳）或文本。min 或 max 留为 null 表示该端不设限",
  Bucket:
    "按 dateField 的日、周（从周一开始）或月分组，按日期排序，求和与计数时空周期为 0；key 为 \"YYYY-MM-DD\"，月份为 \"YYYY-MM\"",
  Cumulative: "field 被替换为累计总和的行的副本（field 为 \"\" 时用于数字列表）",
  MovingAvg: "field 被替换为最近 window 个值平均值的行的副本（field 为 \"\" 时用于数字列表）",
  Change: "从 previous 到 current 的百分比变化，例如 @Change(120, 100) 为 20；previous 为 0 时为 null",
  Histogram:
    "把数字按等宽区间计数为 {key, value} 行：key 是区间起点，value 是计数；min 和 max 固定范围，默认使用数据的范围",
  Stats: "数字的摘要统计，空列表时全部为 0",
};

const spec = JSON.parse(readFileSync(specPath, "utf8"));
const missing = [];

for (const [name, description] of Object.entries(functionDescriptions)) {
  if (spec.functions?.[name]) {
    spec.functions[name].description = description;
  } else {
    missing.push(`函数 ${name}`);
  }
}

const untranslatedComponents = Object.keys(spec.components ?? {}).filter(
  (name) => !/[\u4e00-\u9fff]/.test(spec.components[name].description ?? ""),
);
const untranslatedFunctions = Object.keys(spec.functions ?? {}).filter(
  (name) => !/[\u4e00-\u9fff]/.test(spec.functions[name].description ?? ""),
);

writeFileSync(specPath, `${JSON.stringify(spec, null, 2)}\n`, "utf8");

if (missing.length > 0) {
  console.warn(`[localize-spec] 函数映射表中找不到：${missing.join("、")}`);
}
if (untranslatedComponents.length > 0) {
  console.warn(
    `[localize-spec] 组件描述缺少中文，请补在 src/lib/hos7 的 defineComponent 里：${untranslatedComponents.join("、")}`,
  );
}
if (untranslatedFunctions.length > 0) {
  console.warn(
    `[localize-spec] 以下函数没有中文描述，保留了英文：${untranslatedFunctions.join("、")}`,
  );
}
console.log(`[localize-spec] 已写入中文说明：${specPath}`);
