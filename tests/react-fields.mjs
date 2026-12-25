import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.REACT_BASE_URL || "http://127.0.0.1:4174/";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
});

const readFields = (group) =>
  [...group.querySelectorAll(".ui-field")].map((field) => {
    const label = field.querySelector(".ui-field-label");
    const input = field.querySelector(
      ".wl-react-select-trigger, input:not([type=hidden])",
    );
    let frame = input;
    while (frame !== field && !parseFloat(getComputedStyle(frame).borderWidth))
      frame = frame.parentElement;
    const text = getComputedStyle(label);
    const inner = getComputedStyle(input);
    const outer = getComputedStyle(frame);
    const box = frame.getBoundingClientRect();
    const labelBox = label.getBoundingClientRect();
    const round = (value) => Math.round(value * 2) / 2;
    return {
      name: label.textContent,
      invalid: input.getAttribute("aria-invalid") === "true",
      border: outer.borderTopColor,
      geometry: {
        label: [text.fontSize, text.fontWeight, text.lineHeight, text.color],
        gap: round(box.top - labelBox.bottom),
        height: round(box.height),
        width: round(field.getBoundingClientRect().width - box.width),
        frame: [outer.borderTopWidth, outer.borderTopLeftRadius],
        text: [inner.fontSize, inner.fontWeight],
        inset: round(
          input.getBoundingClientRect().left -
            box.left +
            parseFloat(inner.paddingLeft) +
            parseFloat(inner.borderLeftWidth),
        ),
      },
    };
  });

try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      reducedMotion: "reduce",
      viewport: { width, height: 820 },
    });
    await page.goto(`${base}#comp-campo`);
    const group = page.getByRole("group", { name: "Comparação entre campos" });
    await group.waitFor();
    const fields = await group.evaluate(readFields);
    assert.equal(fields.length, 13);
    const [, reference] = fields;
    const different = fields.filter(
      ({ geometry }) =>
        JSON.stringify(geometry) !== JSON.stringify(reference.geometry),
    );
    assert.deepEqual(
      different.map((field) => JSON.stringify(field)),
      [],
      `${width}: ${JSON.stringify(reference)}`,
    );
    for (const invalid of [true, false])
      assert.equal(
        new Set(
          fields.filter((f) => f.invalid === invalid).map((f) => f.border),
        ).size,
        1,
        `${width}: borda ${invalid ? "com erro" : "normal"}`,
      );
    await page.goto(`${base}#comp-upload`);
    const upload = await page
      .locator(".wl-react-upload")
      .first()
      .evaluate((field) => {
        const parent = field.parentElement;
        const { paddingLeft, paddingRight } = getComputedStyle(parent);
        return {
          field: field.getBoundingClientRect().width,
          column:
            parent.clientWidth -
            parseFloat(paddingLeft) -
            parseFloat(paddingRight),
        };
      });
    assert.ok(width < 1440 || upload.column > 620, "coluna larga no catálogo");
    assert.ok(
      Math.abs(upload.field - upload.column) <= 1,
      `${width}: campo de arquivo ${JSON.stringify(upload)}`,
    );
    const field = page.locator(".wl-react-upload").first();
    await field.locator("input[type=file]").setInputFiles({
      name: `Captura_${"20261225".repeat(8)}.png`,
      mimeType: "image/png",
      buffer: Buffer.from("89504e470d0a1a0a", "hex"),
    });
    await field.getByRole("button", { name: "Remover arquivo" }).waitFor();
    const chosen = await field.evaluate((node) => {
      const preview = node.querySelector("img");
      preview?.remove();
      const textLeft = (element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().left;
      };
      const remove = node.querySelector(".wl-react-upload-preview button");
      const offset = () =>
        textLeft(remove) -
        textLeft(node.querySelector(".wl-react-upload-status"));
      const enabled = offset();
      // Button wraps itself in this hint while it is disabled.
      const hint = document.createElement("span");
      hint.className = "wl-disabled-hint";
      remove.replaceWith(hint);
      hint.append(remove);
      return {
        width: node.getBoundingClientRect().width,
        overflow: node.scrollWidth - node.clientWidth,
        offsets: [enabled, offset()],
      };
    });
    assert.ok(
      chosen.overflow <= 0 && Math.abs(chosen.width - upload.field) <= 1,
      `${width}: nome comprido ${JSON.stringify({ ...chosen, before: upload.field })}`,
    );
    assert.ok(
      chosen.offsets.every((offset) => Math.abs(offset) <= 1),
      `${width}: remover alinhado ao nome ${JSON.stringify(chosen)}`,
    );
    await page.close();
  }
  console.log(
    "Campos: rótulo, distância, altura, largura, borda e recuo iguais",
  );
} finally {
  await browser.close();
}
