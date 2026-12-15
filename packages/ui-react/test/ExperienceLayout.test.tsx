import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { describe, afterEach, expect, it } from "vitest";
import { ExperienceLayout } from "../src/ExperienceLayout";
afterEach(cleanup);
describe("ExperienceLayout", () => {
  it("should keep the form accessible while decorative movement can be paused and resumed", () => {
    const { container } = render(
      <ExperienceLayout
        brand="Produto"
        eyebrow="Apresentação"
        title="Tudo flui"
        description="Um caminho claro"
        footer="Continuar"
      >
        <h1>Entrar</h1>
        <label>
          E-mail
          <input name="email" />
        </label>
      </ExperienceLayout>,
    );
    expect(screen.getByRole("heading", { name: "Entrar" })).toBeTruthy();
    expect(screen.getByLabelText("E-mail")).toBeTruthy();
    expect(
      container.querySelector(".wl-react-journey")?.getAttribute("aria-hidden"),
    ).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Pausar animações" }));
    expect(container.querySelector('[data-motion="paused"]')).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retomar animações" }));
    expect(container.querySelector('[data-motion="playing"]')).toBeTruthy();
  });
  it("should support contained recovery states without owning any navigation or permission logic", () => {
    const { container } = render(
      <ExperienceLayout
        contained
        variant="restricted"
        brand="Produto"
        eyebrow="Protegido"
        title="Seu caminho"
        description="Continue em outra área"
      >
        <h1>Acesso negado</h1>
      </ExperienceLayout>,
    );
    expect(
      container.querySelector(
        '[data-contained="true"][data-variant="restricted"]',
      ),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Acesso negado",
    );
  });
});
