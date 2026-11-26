import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";

const spec = JSON.parse(readFileSync("src/generated/spec.json", "utf8"));
const parser = createParser(spec.schema, spec.root);

for (const [index, example] of spec.promptOptions.examples.entries()) {
  const start = example.indexOf("root = ");
  const program = start >= 0 ? example.slice(start) : example;
  const result = parser.parse(program);
  const { errors, unresolved, orphaned, statementCount, incomplete } = result.meta;
  console.log(
    `示例 ${index + 1}: root=${!!result.root} incomplete=${incomplete} statements=${statementCount} unresolved=${JSON.stringify(unresolved)} orphaned=${JSON.stringify(orphaned)}`,
  );
  for (const error of errors) console.log("  ERR", error.message ?? error);
}
