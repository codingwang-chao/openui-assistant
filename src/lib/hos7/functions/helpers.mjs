import { z } from "zod/v4";
//#region src/lib/functions/helpers.ts
const list = () => z.array(z.any());
const numbers = () => z.array(z.number());
const date = () => z.union([z.string(), z.number()]);
const agg = () => z.enum([
	"sum",
	"avg",
	"count",
	"min",
	"max"
]);
/** 从一行里读 `field`，支持点路径；"" 表示条目本身，和 @Filter 一致。 */
function read(item, field) {
	if (!field) return item;
	let cur = item;
	for (const key of field.split(".")) {
		if (cur == null || typeof cur !== "object") return void 0;
		cur = cur[key];
	}
	return cur;
}
/**
* 按值判断相等：列表和对象逐项比较，数字也认它的字符串形式
* （从输入框来的 id 经常是字符串）。
*/
function same(a, b) {
	if (a === b) return true;
	if (typeof a === "number" && typeof b === "string" || typeof a === "string" && typeof b === "number") return String(a) === String(b);
	if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
	if (Array.isArray(a) !== Array.isArray(b)) return false;
	if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
	const ka = Object.keys(a);
	const kb = Object.keys(b);
	return ka.length === kb.length && ka.every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));
}
/** 一个有限数字；不合法就抛错，由运行时转成 null。 */
function finite(value) {
	if (!Number.isFinite(value)) throw new Error("result is not a finite number");
	return value;
}
function toNum(value) {
	if (typeof value === "number") return Number.isFinite(value) ? value : null;
	if (typeof value === "string" && value.trim() !== "") {
		const n = Number(value);
		return Number.isFinite(n) ? n : null;
	}
	return null;
}
/** 聚合从各行读出的数字；count 统计行数。 */
function aggregate(rows, field, how) {
	if (how === "count") return rows.length;
	const values = rows.map((r) => toNum(read(r, field ?? ""))).filter((v) => v !== null);
	if (!values.length) return 0;
	switch (how) {
		case "sum": return values.reduce((a, b) => a + b, 0);
		case "avg": return values.reduce((a, b) => a + b, 0) / values.length;
		case "min": return Math.min(...values);
		case "max": return Math.max(...values);
	}
}
/** 按 key 分组，保持第一次出现的顺序。 */
function groups(rows, key) {
	const out = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const raw = read(row, key);
		const k = typeof raw === "number" ? raw : raw == null || raw === "" ? "Unknown" : String(raw);
		const bucket = out.get(k);
		if (bucket) bucket.push(row);
		else out.set(k, [row]);
	}
	return out;
}
const MAX_ITEMS = 1e4;
//#endregion
export { MAX_ITEMS, agg, aggregate, date, finite, groups, list, numbers, read, same, toNum };

//# sourceMappingURL=helpers.mjs.map