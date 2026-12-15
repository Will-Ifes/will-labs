import assert from "node:assert/strict";

export async function chooseTheme(page, label) {
  await page.getByRole("button", { name: /Tema / }).click();
  const picker = page.getByRole("group", { name: "Escolha um tema" });
  const choice = picker.getByRole("button", { name: label, exact: true });
  for (let steps = 0; steps < 8; steps++) {
    assert.equal(await picker.locator(".site-theme-grid > button").count(), 2);
    if (await choice.isVisible()) {
      const card = await choice.boundingBox();
      const preview = await choice.locator(".site-theme-sample").boundingBox();
      assert.ok(
        card && preview && preview.width >= card.width * 0.8,
        "Theme preview should fill the card",
      );
      await choice.click();
      await picker.waitFor({ state: "hidden" });
      return;
    }
    await picker.getByRole("button", { name: "Próxima família" }).click();
  }
  throw Error("Theme not found: " + label);
}
