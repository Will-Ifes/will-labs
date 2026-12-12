import { mkdir, writeFile } from "node:fs/promises";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "playwright";

const base = process.env.REACT_BASE_URL || "http://127.0.0.1:4174/";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
});
const report = [];

try {
  for (const [width, theme] of [
    [1440, "paper"],
    [390, "petrol-dark"],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    try {
      await context.addInitScript((choice) => {
        localStorage.setItem("wl-react-theme-choice", choice);
      }, theme);
      const page = await context.newPage();
      await page.goto(base);
      const links = page.locator('#site-nav a[href^="#"]');
      await links.first().waitFor({ state: "attached" });
      const hashes = await links.evaluateAll((anchors) =>
        anchors.map((anchor) => anchor.getAttribute("href")),
      );
      for (const hash of new Set([...hashes, "#avancados"])) {
        const view = hash.slice(1);
        await page.goto(base + hash);
        await page.locator(`main [data-view="${view}"]`).waitFor();
        const { violations } = await new AxeBuilder({ page })
          .include("main")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        report.push({
          view,
          width,
          theme,
          violations: violations.map(({ id, impact, description, nodes }) => ({
            id,
            impact,
            description,
            nodes: nodes.map(({ target, failureSummary }) => ({
              target,
              failureSummary,
            })),
          })),
        });
      }
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}

await mkdir("evidence/catalog-react", { recursive: true });
await writeFile(
  "evidence/catalog-react/all-views-axe.json",
  JSON.stringify(report, null, 2),
);
const violations = report.reduce(
  (total, result) => total + result.violations.length,
  0,
);
console.log(
  new Set(report.map(({ view }) => view)).size +
    " views auditadas no catálogo React; " +
    violations +
    " ocorrências axe. Relatório: evidence/catalog-react/all-views-axe.json",
);
