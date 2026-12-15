import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { build } from "vite";
import { randomUUID } from "node:crypto";

const output = resolve(process.argv[2] || "evidence/visual/current");
const site = resolve(process.argv[3] || "apps/site/dist");
const root = "http://catalog.test/";
const gallery = resolve("node_modules/.cache", "visual-" + randomUUID());
await mkdir(output, { recursive: true });
if (!process.env.CATALOG_ONLY)
  await build({
    configFile: false,
    root: resolve("tests/visual"),
    logLevel: "error",
    build: { outDir: gallery },
  });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
});
const inventory = new Set();
const watchdog = setTimeout(
  () => {
    console.error("Capture timed out");
    process.exit(1);
  },
  process.env.FIXTURES_ONLY ? 40000 : 600000,
);
try {
  for (const [device, width] of [
    ["desktop", 1440],
    ["mobile", 390],
  ]) {
    for (const theme of ["indigo-light", "petrol-dark"]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        locale: "pt-BR",
        timezoneId: "America/Sao_Paulo",
        reducedMotion: "reduce",
        colorScheme: theme.endsWith("dark") ? "dark" : "light",
      });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.stack));
      await page.clock.setFixedTime(new Date("2026-06-15T15:00:00Z"));
      await page.addInitScript(
        (value) => localStorage.setItem("wl-react-theme-choice", value),
        theme,
      );
      await page.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        if (
          ![root, "http://fixtures.test/"].includes(url.origin + "/") ||
          !/^\/[a-z0-9_./-]*$/i.test(url.pathname)
        )
          return route.abort();
        const directory = url.origin + "/" === root ? site : gallery;
        await route
          .fulfill({
            path: join(
              directory,
              url.pathname === "/" ? "index.html" : url.pathname,
            ),
          })
          .catch(() => route.abort());
      });
      const shoot = async (view) => {
        if (!/^[a-z0-9-]+$/.test(view)) throw Error(view);
        const name = view + "-" + theme + "-" + device + ".png";
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            [...document.images]
              .filter((i) => i.currentSrc || i.src)
              .map((i) => {
                i.loading = "eager";
                return i.decode();
              }),
          );
        });
        if (errors.length) throw Error(name + " " + errors.join("; "));
        await page.screenshot({
          timeout: 12000,
          fullPage: true,
          animations: "disabled",
          caret: "hide",
          scale: "css",
          path: join(output, name),
        });
        inventory.add(name);
      };
      await page.goto(root);
      const links = page.locator('#site-nav a[href^="#"]');
      await links.first().waitFor({ state: "attached" });
      const views = await links.evaluateAll((items) =>
        items.map((item) => item.hash.slice(1)),
      );
      for (const view of process.env.FIXTURES_ONLY
        ? []
        : new Set([...views, "avancados"])) {
        await page.goto(root + "#" + view);
        await page.locator('main [data-view="' + view + '"]').waitFor();
        await page.evaluate(() => window.scrollTo(0, 0));
        await shoot(view);
        if (view === "comp-slider") {
          const track = page.locator(".ui-carousel-track").first();
          const visible = () =>
            track.evaluate((node) => {
              const bounds = node.getBoundingClientRect();
              return [...node.children].filter(
                (card) =>
                  card.getBoundingClientRect().right <= bounds.right + 1,
              ).length;
            });
          const columns = await visible();
          if (columns !== (page.viewportSize().width < 500 ? 1 : 3))
            throw Error("Quantidade inicial de cards: " + columns);
        }
        if (view === "comp-botoes" && !process.env.CATALOG_ONLY) {
          const editor = page.locator(".site-playground");
          await editor.getByText("Testar", { exact: true }).click();
          await editor
            .getByText("Controles do exemplo", { exact: true })
            .waitFor();
          await editor.scrollIntoViewIfNeeded();
          await shoot("editor");
          await editor.getByText("Propriedades", { exact: true }).click();
          await editor
            .getByRole("searchbox", { name: "Buscar propriedade" })
            .fill("loading");
          await editor
            .getByRole("rowheader")
            .filter({ hasText: /^loading$/ })
            .waitFor();
          await editor.getByText("JavaScript", { exact: true }).click();
          await editor
            .locator("pre")
            .filter({ hasText: "UI.Button" })
            .waitFor();
          await shoot("editor-js");
        }
        if (view === "comp-schedule") {
          await page
            .getByRole("button", { name: "Agendar veículo", exact: true })
            .click();
          const form = page.getByRole("dialog", { name: "Agendar veículo" });
          await form
            .getByLabel("Veículo", { exact: true })
            .fill("Veículo de teste");
          await form.getByLabel("Data desejada").fill("2026-06-16");
          await form.getByLabel("Motivo da visita").fill("Inspeção dos freios");
          await form
            .getByRole("button", { name: "Confirmar agendamento" })
            .click();
          await form.waitFor({ state: "hidden" });
          const calendar = page.getByRole("region", {
            name: "Agenda de veículos",
          });
          const entry = calendar.getByRole("button", {
            name: /^Veículo de teste;.*Horário a combinar/,
          });
          await entry.waitFor();
          const list = page.getByRole("complementary", {
            name: "Agendamentos do período",
          });
          await list.getByText("Veículo de teste", { exact: true }).waitFor();
          await shoot("agenda-agendamento");
          await entry.click();
          const details = page.getByRole("dialog", {
            name: "Detalhes do agendamento",
          });
          await details.getByText("Inspeção dos freios").waitFor();
          await page.keyboard.press("Escape");
        }
        if (view === "comp-floating-panel") {
          await page
            .getByRole("button", { name: "Abrir painel flutuante" })
            .click();
          const panel = page.getByRole("dialog", { name: "Ajuda rápida" });
          await panel.waitFor();
          const close = panel.getByRole("button", { name: "Fechar painel" });
          const glyph = await close.locator("svg").boundingBox();
          const control = await close.boundingBox();
          if (
            glyph?.width !== 16 ||
            glyph?.height !== 16 ||
            !control ||
            control.width < 36 ||
            control.height < 36
          ) {
            throw Error(
              "O ícone do painel deve medir 16 px com alvo clicável de pelo menos 36 px",
            );
          }
          await shoot("painel-aberto");
          const body = await panel.locator(".wl-floating-body p").boundingBox();
          const before = await panel.boundingBox();
          if (!body || !before) throw Error("Painel sem área para arrastar");
          const delta = before.y >= 100 ? -80 : 80;
          await page.mouse.move(body.x + 20, body.y + 6);
          await page.mouse.down();
          await page.mouse.move(body.x + 35, body.y + 6 + delta, { steps: 8 });
          await page.mouse.up();
          const after = await panel.boundingBox();
          if (
            !after ||
            Math.abs(after.y - before.y) < 60 ||
            (await page.evaluate(() =>
              Boolean(window.getSelection()?.toString()),
            ))
          ) {
            throw Error(
              "Arrastar pelo texto deve mover o painel sem selecionar conteúdo",
            );
          }
          await page.keyboard.press("Escape");
        }
        if (view === "avancados") {
          for (const button of ["Abrir modal", "Abrir drawer"]) {
            await page
              .getByRole("button", { name: button, exact: true })
              .click();
            await page.getByRole("dialog").waitFor();
            await shoot(button.split(" ")[1] + "-open");
            await page.keyboard.press("Escape");
            await page.getByRole("dialog").waitFor({ state: "hidden" });
          }
        }
      }
      if (!process.env.CATALOG_ONLY) {
        await page.goto("http://fixtures.test/", { waitUntil: "commit" });
        await page
          .locator("[data-ready]")
          .waitFor({ state: "attached", timeout: 2000 })
          .catch((e) => {
            throw Error(errors.join(",") || e.message);
          });
        const required = await page.locator("body").getAttribute("data-ready");
        for (const key of required.split(" "))
          if (key !== "avancados" && !views.includes(key))
            throw Error("Página ausente " + key);
        await page.locator("#react > *").first().waitFor();
        await shoot("contratos");
        await page.evaluate(() => window.showFeedback());
        await shoot("toast-js");
        await page.evaluate(() => window.showDialog());
        await shoot("dialog-js");
      }
      console.log(device, theme, inventory.size);
      await page.close();
    }
  }
  await writeFile(
    join(output, "inventory.json"),
    JSON.stringify([...inventory].sort(), null, 2),
  );
} finally {
  clearTimeout(watchdog);
  await browser.close();
}
