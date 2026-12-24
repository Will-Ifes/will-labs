// The full suite runs on Chromium; this covers Firefox and WebKit.
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { firefox, webkit } from "playwright";

const context = describe;
const BASE_URL = process.env.REACT_BASE_URL || "http://127.0.0.1:4174/";
const ENGINES = { firefox, webkit };
const selected = (process.env.BROWSERS || "firefox,webkit").split(",");

for (const name of selected) {
  const engine = ENGINES[name];
  if (!engine) throw new Error(`Unknown browser: ${name}`);

  describe(`React catalog on ${name}`, () => {
    let browser;
    let page;
    const pageErrors = [];

    before(async () => {
      browser = await engine.launch();
      page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      page.on("pageerror", (error) => pageErrors.push(error.message));
    });

    after(async () => {
      await browser?.close();
    });

    context("when the home page loads", () => {
      it("should render the catalog without page errors", async () => {
        await page.goto(BASE_URL);
        await page.getByRole("navigation").first().waitFor();

        assert.deepEqual(pageErrors, []);
      });
    });

    describe("Dropdown", () => {
      context("when opened by click", () => {
        it("should move focus to the first item", async () => {
          await page.goto(`${BASE_URL}#avancados`);

          await page.getByRole("button", { name: /Mais ações/ }).click();

          const focused = await page.evaluate(() =>
            document.activeElement?.textContent?.trim(),
          );
          assert.equal(focused, "Duplicar rascunho");
        });
      });

      context("when an item is chosen with the keyboard", () => {
        it("should report the chosen action", async () => {
          await page.keyboard.press("ArrowDown");
          await page.keyboard.press("Enter");

          await page.getByText("Ação escolhida: Arquivar.").waitFor();
        });
      });
    });

    describe("Select", () => {
      context("when an option is focused and Enter is pressed", () => {
        it("should show the option in the trigger", async () => {
          await page
            .getByRole("button", { name: "Categoria", exact: false })
            .first()
            .click();
          await page
            .getByRole("listbox", { name: "Categoria" })
            .getByRole("option", { name: /Engenharia/ })
            .focus();

          await page.keyboard.press("Enter");

          await page
            .getByRole("button", { name: /Categoria Engenharia/ })
            .waitFor();
        });
      });
    });

    describe("DataTable columns", () => {
      for (const [width, overflow] of [
        [1500, 0],
        [900, 0],
        [600, 260],
      ]) {
        it(`should share ${width}px and keep the action column fixed`, async () => {
          await page.goto(BASE_URL);
          const layout = await page.evaluate((size) => {
            const columns = [7.5, 7.5, 10, 9.25, 7.5, 7.25];
            const area = document.createElement("div");
            area.className = "wl-react-data-scroll";
            area.style.cssText = `box-sizing: content-box; width: ${size}px`;
            area.innerHTML = `<table style="min-inline-size: calc(784px + var(--wl-table-action-width))">
              <colgroup>${columns.map((rem) => `<col style="width: ${(rem / 49) * 100}%">`).join("")}<col class="wl-react-action-width"></colgroup>
              <tbody><tr>${"<td>x</td>".repeat(6)}<td class="wl-react-actions-column">x</td></tr></tbody>
            </table>`;
            document.body.append(area);
            const cells = [...area.querySelectorAll("td")].map(
              (cell) => cell.getBoundingClientRect().width,
            );
            return {
              overflow: area.scrollWidth - area.clientWidth,
              action: Math.round(cells[6]),
              ratio: cells[2] / cells[0],
            };
          }, width);

          assert.equal(layout.action, 76);
          assert.ok(Math.abs(layout.ratio - 10 / 7.5) < 0.02, layout.ratio);
          assert.ok(
            Math.abs(layout.overflow - overflow) <= 1,
            String(layout.overflow),
          );
        });
      }
    });
  });
}
