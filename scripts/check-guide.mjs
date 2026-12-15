import ts from "typescript-ast-parser";
import { build } from "vite";
import { readFile } from "node:fs/promises";
async function loadSource(source) {
  const { output } = await build({
    configFile: false,
    logLevel: "error",
    build: {
      write: false,
      minify: false,
      lib: { entry: source, formats: ["es"] },
    },
  }).then((result) => (Array.isArray(result) ? result[0] : result));
  return import(
    "data:text/javascript;base64," +
      Buffer.from(output[0].code).toString("base64")
  );
}
const { initial, exampleCode } = await loadSource(
  "apps/site/src/features/catalog/example-code.ts",
);
const { nativeNames, nativeCode } = await loadSource(
  "apps/site/src/features/catalog/native-examples.ts",
);
const metadata = JSON.parse(
  await readFile("packages/ui-react/component-catalog.json", "utf8"),
);
const snippets = new Map();
for (const { name } of metadata.components) {
  if (!initial[name]) throw Error("Exemplo ausente " + name);
  snippets.set(
    process.cwd().replaceAll("\\", "/") + "/" + name + ".tsx",
    exampleCode(name, initial[name]),
  );
}
const options = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  exactOptionalPropertyTypes: true,
  noEmit: true,
  skipLibCheck: true,
  types: ["react"],
};
const host = ts.createCompilerHost(options);
const read = host.readFile.bind(host);
host.readFile = (file) => snippets.get(file) ?? read(file);
const program = ts.createProgram([...snippets.keys()], options, host);
const errors = ts.getPreEmitDiagnostics(program);
if (errors.length) {
  console.error(ts.formatDiagnostics(errors, host));
  process.exitCode = 1;
} else console.log(snippets.size + " exemplos React compilados");

const entry =
  process.cwd().replaceAll("\\", "/") +
  "/apps/site/src/features/catalog/native-examples.ts";
const snippetsJs = nativeNames.map((name) => nativeCode(name));
const moduleCode =
  [
    ...new Set(
      snippetsJs.flatMap((code) =>
        code.split("\n").filter((line) => line.startsWith("import ")),
      ),
    ),
  ].join("\n") +
  "\n" +
  snippetsJs
    .map(
      (code) =>
        "window.guideExamples.push(() => {\n" +
        code
          .split("\n")
          .filter((line) => !line.startsWith("import "))
          .join("\n") +
        "\n});",
    )
    .join("\n");
const bundled = await build({
  configFile: false,
  logLevel: "error",
  plugins: [
    {
      name: "guide-check",
      transform(_code, id) {
        if (id === entry) return moduleCode;
      },
    },
  ],
  build: { write: false, lib: { entry, formats: ["es"] } },
});
console.log(nativeNames.length + " exemplos JavaScript empacotados");

if (process.argv.includes("--browser")) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
  });
  try {
    const page = await browser.newPage();
    const browserErrors = [];
    page.on("pageerror", (error) => browserErrors.push(error.message));
    const js = (Array.isArray(bundled) ? bundled[0] : bundled).output.find(
      (o) => o.type === "chunk",
    ).code;
    await page.evaluate(() => {
      window.guideExamples = [];
    });
    await page.addScriptTag({ content: js });
    for (const [i, name] of nativeNames.entries()) {
      await page.evaluate((index) => {
        document.body.replaceChildren();
        window.guideExamples[index]();
      }, i);
      if (name === "Dropdown") {
        await page
          .getByRole("button", { name: /Ações/ })
          .click({ timeout: 3000 });
        await page
          .getByRole("menuitem", { name: "Abrir" })
          .click({ timeout: 3000 });
        if ((await page.locator("output").textContent()) !== "Abrir")
          throw Error(name);
      }
      if (browserErrors.length)
        throw Error(name + " " + browserErrors.join(" "));
    }
    console.log(nativeNames.length + " exemplos executados no Chromium");
  } finally {
    await browser.close();
  }
}
