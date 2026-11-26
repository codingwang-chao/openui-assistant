/**
 * 纯函数集合（@Sum、@Filter、@FormatDate 等）。
 *
 * 源码取自 `@openuidev/intelligent-ui-library` 0.0.2 的 `dist/lib/functions`
 * （MIT License），原样保留行为，只改成本地副本：那样打包时不会把整个
 * 组件库、Katex 和图标表带进浏览器。
 */
import { colorFunctions } from "./colors.mjs";
import { dateFunctions } from "./dates.mjs";
import { dataFunctions } from "./data.mjs";
import { listFunctions } from "./lists.mjs";
import { numberFunctions } from "./numbers.mjs";
import { textFunctions } from "./text.mjs";
//#region src/lib/functions/index.ts
/**
* 模型以 @Name(args) 调用的通用函数，用来在页面里计算：编辑 $variables 里保存的
* 列表、做数学、格式化文本和日期、把 Query 的行整理成图表。除 @Random、@Pick、
* @Shuffle、@Now、@Today 之外都是纯函数。参数不合法或抛错时，调用结果为 null。
*/
const functions = [
	...listFunctions,
	...numberFunctions,
	...textFunctions,
	...colorFunctions,
	...dateFunctions,
	...dataFunctions
];
//#endregion
export { functions };

//# sourceMappingURL=index.mjs.map