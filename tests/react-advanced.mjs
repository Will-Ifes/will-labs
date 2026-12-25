import { chooseTheme } from "./theme-picker.mjs";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { themeOptions } from "@will-labs/tokens/themes.js";

const base = process.env.REACT_BASE_URL || "http://127.0.0.1:4174/";
await mkdir("evidence/catalog-react", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
});
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 820 },
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${base}#avancados`);
    await page
      .getByRole("heading", { name: "Seleção, camadas e entrada." })
      .waitFor();
    const withinViewport = async (locator) => {
      const box = await locator.boundingBox();
      assert.ok(box, "camada visível");
      assert.ok(
        box.x >= -1 &&
          box.y >= -1 &&
          box.x + box.width <= width + 1 &&
          box.y + box.height <= 821,
        JSON.stringify(box),
      );
    };
    for (const [theme, [label]] of Object.entries(themeOptions)) {
      await chooseTheme(page, label);
      await page.waitForTimeout(250);
      const help = await page.evaluate(() => {
        const field = document.createElement("div");
        field.className = "wl-react-checkbox";
        field.innerHTML =
          '<label><input type="checkbox" /><span>Rótulo</span></label><small>Ajuda</small>';
        document.querySelector("main").append(field);
        const name = field.querySelector("span").getBoundingClientRect();
        const small = field.querySelector("small");
        const text = small.getBoundingClientRect();
        const indent = parseFloat(getComputedStyle(small).paddingInlineStart);
        field.remove();
        return {
          inline: Math.round(text.left + indent - name.left),
          below: text.top - name.bottom,
        };
      });
      assert.equal(help.inline, 0, "checkbox help lines up with its label");
      assert.ok(
        help.below >= 0 && help.below <= 12,
        `checkbox help stays next to its label: ${help.below}`,
      );
      await page.getByRole("button", { name: "Abrir modal" }).click();
      const modal = page.getByRole("dialog", { name: "Arquivar fluxo?" });
      await withinViewport(modal);
      const close = modal.getByRole("button", {
        name: "Fechar Arquivar fluxo?",
      });
      const icon = await close.locator("svg").boundingBox();
      const target = await close.boundingBox();
      assert.equal(icon?.width, 16, "close glyph matches the loading icon");
      assert.equal(icon?.height, 16);
      assert.ok(target.width >= 36 && target.height >= 36);
      const scroll = await modal.evaluate((dialog) => {
        const body = dialog.querySelector(".wl-react-dialog-body");
        const header = dialog.querySelector(".wl-react-dialog-layout > header");
        for (let index = 0; index < 60; index++) {
          const paragraph = document.createElement("p");
          paragraph.textContent = `Long dialog content ${index}`;
          body.append(paragraph);
        }
        const hiddenValue = document.createElement("select");
        hiddenValue.className = "wl-react-form-value";
        const last = document.createElement("p");
        last.textContent = "Mensagem no fim do formulário";
        body.append(hiddenValue, last);
        const headerTop = header.getBoundingClientRect().top;
        body.scrollTop = body.scrollHeight;
        body.scrollTop = 0;
        last.scrollIntoView({ block: "center" });
        const revealed = last.getBoundingClientRect();
        const frame = body.getBoundingClientRect();
        body.scrollTop = body.scrollHeight;
        return {
          outerOverflow: dialog.scrollHeight - dialog.clientHeight,
          outerScroll: dialog.scrollTop,
          revealed:
            revealed.top >= frame.top && revealed.bottom <= frame.bottom,
          innerOverflow: body.scrollHeight - body.clientHeight,
          atEnd: body.scrollHeight - body.clientHeight - body.scrollTop,
          headerMovement: header.getBoundingClientRect().top - headerTop,
        };
      });
      assert.equal(scroll.outerOverflow, 0, "only the dialog body scrolls");
      assert.equal(
        scroll.outerScroll,
        0,
        "revealing a message keeps the dialog in place",
      );
      assert.ok(
        scroll.revealed,
        "the revealed message is inside the dialog body",
      );
      assert.ok(scroll.innerOverflow > 0, "long content remains scrollable");
      assert.ok(scroll.atEnd <= 1, "the end of the content is reachable");
      assert.equal(scroll.headerMovement, 0, "header stays visible");
      await page.keyboard.press("Escape");
      await modal.waitFor({ state: "hidden" });
      assert.equal(
        await page.evaluate(() => document.activeElement?.textContent?.trim()),
        "Abrir modal",
      );
      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      assert.equal(
        axe.violations.length,
        0,
        `${width}/${theme}: ${JSON.stringify(axe.violations.map((v) => v.id))}`,
      );
    }
    await page.getByRole("button", { name: "Abrir drawer" }).click();
    const drawer = page.getByRole("dialog", { name: "Editar fluxo" });
    await withinViewport(drawer);
    await drawer.getByRole("button", { name: "Cancelar" }).click();
    await drawer.waitFor({ state: "hidden" });
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent?.trim()),
      "Abrir drawer",
    );
    await page.getByRole("button", { name: "Abrir modal" }).click();
    await page.getByRole("button", { name: "Fechar Arquivar fluxo?" }).click();
    await page
      .getByRole("dialog", { name: "Arquivar fluxo?" })
      .waitFor({ state: "hidden" });
    await page
      .getByRole("button", { name: "Categoria", exact: false })
      .first()
      .click();
    const list = page.getByRole("listbox", { name: "Categoria" });
    await withinViewport(list);
    await list.getByRole("option", { name: /Engenharia/ }).focus();
    await page.keyboard.press("Enter");
    assert.match(
      await page
        .getByRole("button", { name: /Categoria Engenharia/ })
        .innerText(),
      /Engenharia/,
    );
    await page.getByRole("combobox", { name: "Categoria assíncrona" }).click();
    await page
      .getByRole("combobox", { name: "Categoria assíncrona" })
      .fill("erro");
    await page.getByText("Não foi possível carregar as opções.").waitFor();
    await page
      .getByRole("combobox", { name: "Categoria assíncrona" })
      .fill("Acess");
    await page.getByRole("option", { name: /Acessibilidade/ }).click();
    assert.match(
      await page
        .getByRole("combobox", { name: "Categoria assíncrona" })
        .inputValue(),
      /Acessibilidade/,
    );
    await page.getByRole("button", { name: "Pessoas" }).click();
    await page.getByRole("checkbox", { name: /Participante 01/ }).check();
    await page.getByRole("button", { name: "Concluir" }).click();
    await page.getByRole("button", { name: "Remover Participante 01" }).click();
    assert.equal(
      await page
        .getByRole("button", { name: "Remover Participante 01" })
        .count(),
      0,
    );
    await page.setViewportSize({ width, height: 650 });
    await page.getByRole("combobox", { name: "Participantes" }).click();
    const multiOptions = page
      .getByRole("dialog", { name: "Participantes", exact: true })
      .getByRole("group", { name: "Opções disponíveis" });
    await multiOptions
      .getByRole("checkbox", { name: /Participante 06/ })
      .waitFor();
    for (const participant of ["Participante 12", "Participante 18"]) {
      await multiOptions.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
      });
      await multiOptions.getByRole("checkbox", { name: participant }).waitFor();
    }
    assert.equal(
      await page.getByRole("button", { name: "Carregar mais" }).count(),
      0,
    );
    await page.getByRole("combobox", { name: "Participantes" }).fill("erro");
    await page
      .getByText("Não foi possível carregar. Suas seleções foram mantidas.")
      .waitFor();
    await page
      .getByRole("combobox", { name: "Participantes" })
      .fill("Participante 20");
    await page.getByRole("checkbox", { name: /Participante 20/ }).check();
    await page.getByRole("button", { name: "Concluir" }).click();
    assert.match(
      await page.locator("#react-multiselect p[role=status]").innerText(),
      /1 pessoa selecionada/,
    );
    await page.setViewportSize({ width, height: 820 });
    await page
      .getByRole("button", { name: "Abrir calendário de Data prevista" })
      .click();
    await withinViewport(
      page.getByRole("dialog", { name: "Calendário de Data prevista" }),
    );
    await page.getByRole("button", { name: "13 de Outubro de 2026" }).click();
    assert.equal(
      await page.getByRole("textbox", { name: "Data prevista" }).inputValue(),
      "13/10/2026",
    );
    await page
      .getByRole("button", { name: "Abrir seleção de hora de Hora prevista" })
      .click();
    await withinViewport(
      page.getByRole("dialog", { name: "Selecionar Hora prevista" }),
    );
    await page.getByRole("button", { name: "15 horas" }).click();
    await page.getByRole("button", { name: "45 minutos" }).click();
    await page.getByRole("button", { name: "Aplicar" }).click();
    assert.equal(
      await page.getByRole("textbox", { name: "Hora prevista" }).inputValue(),
      "15:45",
    );
    await page.locator(".wl-react-upload input[type=file]").setInputFiles({
      name: "teste.png",
      mimeType: "image/png",
      buffer: Buffer.from("89504e470d0a1a0a", "hex"),
    });
    await page.getByText(/Arquivo selecionado: teste.png/).waitFor();
    await page.locator(".wl-react-upload input[type=file]").setInputFiles({
      name: "invalido.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("teste"),
    });
    await page
      .getByRole("alert")
      .filter({ hasText: "Formato não aceito." })
      .waitFor();
    await page.getByText("Nenhum arquivo enviado.").waitFor();
    await page.getByRole("button", { name: "Detalhes da versão" }).click();
    const popover = page.getByRole("dialog", { name: "Versão local" });
    await withinViewport(popover);
    await page.keyboard.press("Escape");
    await popover.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: /Mais ações/ }).click();
    const menu = page.getByRole("menu", { name: "Mais ações" });
    await withinViewport(menu);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await page.getByText(/Ação escolhida:/).waitFor();
    await page.getByRole("button", { name: "O que é isto?" }).focus();
    await withinViewport(page.getByRole("tooltip"));
    await page.screenshot({
      path: `evidence/catalog-react/react-advanced-${width}.png`,
      fullPage: true,
    });
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log(
    "React avançado: seleção, busca, paginação, erros, data/hora, upload, camadas, foco, 16 temas e mobile passaram",
  );
} finally {
  await browser.close();
}
