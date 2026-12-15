import { readFileSync, globSync } from "node:fs";
import ts from "typescript-ast-parser";

const suites = globSync([
  "packages/*/{src,test}/**/*.test.ts*",
  "apps/*/src/**/*.test.ts*",
]);
if (!suites.length) throw Error("No test suites found");
for (const path of suites) {
  const source = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  function visit(node, grouped) {
    let inside = grouped;
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const name = node.expression.text;
      if (name === "describe" || name === "context") inside = true;
      if (name === "it" || name === "test") {
        const title = node.arguments[0];
        if (
          !grouped ||
          name !== "it" ||
          !title ||
          !/^should\s/.test(title.text ?? title.head?.text ?? "")
        ) {
          const line =
            source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
          console.error(
            path,
            line,
            "Expected describe and it starting with should",
          );
          process.exitCode = 1;
        }
      }
    }
    ts.forEachChild(node, (child) => visit(child, inside));
  }
  visit(source, false);
}
console.log(suites.length, "test files checked");
