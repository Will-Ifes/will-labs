import { cleanup, render, screen } from "@testing-library/react";
import { describe, afterEach, expect, it } from "vitest";
import { EmptyState } from "../src/EmptyState";
afterEach(cleanup);
describe("ContextStates", () => {
  it("should distinguish domain emptiness from search/filter emptiness and preserves a useful action", () => {
    const { container } = render(
      <>
        <EmptyState
          title="Nenhum veículo"
          description="Cadastre o primeiro"
          context="vehicles"
          action={<button>Cadastrar veículo</button>}
        />
        <EmptyState
          title="Nenhum cliente"
          description="Cadastre o primeiro"
          context="clients"
        />
        <EmptyState
          title="Sem resultados"
          description="Ajuste sua busca"
          context="search"
        />
        <EmptyState
          title="Sem correspondência"
          description="Limpe os filtros"
          context="filter"
        />
      </>,
    );
    expect(
      screen.getByRole("button", { name: "Cadastrar veículo" }),
    ).toBeTruthy();
    const illustrations = Array.from(
      container.querySelectorAll("svg path"),
    ).map((n) => n.getAttribute("d"));
    expect(new Set(illustrations).size).toBe(4);
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(4);
  });
});
