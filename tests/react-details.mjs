import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.REACT_BASE_URL || "http://127.0.0.1:4174/";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
});
const middle = async (locator) => {
  const box = await locator.boundingBox();
  return box.y + box.height / 2;
};
const color = (locator) =>
  locator.evaluate((node) => getComputedStyle(node).backgroundColor);
const channels = (value) => value.match(/[\d.]+/g).map(Number);

try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      reducedMotion: "reduce",
      viewport: { width, height: 820 },
    });
    await page.goto(`${base}#comp-modal`);
    await page.getByRole("button", { name: "Abrir confirmação" }).click();
    const modal = page.getByRole("dialog", { name: "Arquivar fluxo?" });
    const title = modal.getByRole("heading", { name: "Arquivar fluxo?" });
    const close = modal.getByRole("button", { name: "Fechar Arquivar fluxo?" });
    await modal.getByText("O fluxo sai da lista principal.").waitFor();
    const offset = (await middle(close)) - (await middle(title));
    assert.ok(
      Math.abs(offset) <= 1,
      `${width}: fechar a ${offset}px do título`,
    );

    const button = modal.getByRole("button", {
      name: "Arquivar fluxo",
      exact: true,
    });
    const rest = await color(button);
    await button.hover();
    const over = await color(button);
    assert.notEqual(over, rest, "o ponteiro muda o tom");
    const [red, green, blue] = channels(over);
    assert.ok(red > green && red > blue, `${over} continua vermelho`);
    await page.close();
  }
  console.log("Detalhes: fechar na linha do título e perigo vermelho passaram");
} finally {
  await browser.close();
}
