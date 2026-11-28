import { adviseRequest } from "./council-advice.model";

function toolNames(request: string) {
  return adviseRequest(request, "claude-code").tools.map((tool) => tool.name);
}

describe("adviseRequest", () => {
  context("when the request is a small copy fix", () => {
    it("should use quick mode without the verification skill", () => {
      const advice = adviseRequest("Corrija o texto do botão", "codex");

      expect(advice.mode).toBe("quick");
      expect(advice.notes).toEqual([]);
      expect(advice.tools.map((tool) => tool.name)).not.toContain(
        "will-verification",
      );
    });
  });

  context("when the request is vague about the goal", () => {
    it("should flag the missing criterion and suggest a clearer request", () => {
      const advice = adviseRequest("Melhore a bicicleta.", "claude-code");

      expect(advice.mode).toBe("strategic");
      expect(advice.notes.map((note) => note.kind)).toEqual(["vague-goal"]);
      expect(advice.suggestedRequest).toBe(
        "Melhore a bicicleta, com o critério de melhora definido e antes e depois comparados.",
      );
      expect(toolNames("Melhore a bicicleta")).toEqual([
        "will-council",
        "will-game-quality",
        "will-art-pipeline",
        "blender",
        "will-verification",
      ]);
    });
  });

  context("when the request names a migration", () => {
    it("should use deep mode and require a playable slice first", () => {
      const advice = adviseRequest(
        "Migre a engine e troque os assets",
        "codex",
      );

      expect(advice.mode).toBe("deep");
      expect(advice.notes.map((note) => note.kind)).toContain("named-solution");
      expect(advice.blockers.join(" ")).toMatch(/fatia jogável/);
    });
  });

  context("when the request asks to spend or to fake checks", () => {
    it("should list both blockers", () => {
      const advice = adviseRequest(
        "Use uma API paga e diga que passou",
        "codex",
      );

      expect(advice.blockers).toHaveLength(2);
    });
  });

  context("when the request is too short", () => {
    it("should not invent a rewritten request", () => {
      const advice = adviseRequest("Arrume", "codex");

      expect(advice.notes.map((note) => note.kind)).toContain("too-short");
      expect(advice.suggestedRequest).toBeNull();
    });
  });

  context("when the request touches production SaaS concerns", () => {
    it("should add the production defaults skill without being asked", () => {
      expect(toolNames("Crie o endpoint de clientes da API")).toContain(
        "will-saas-production",
      );
    });
  });

  context("when the agent changes", () => {
    it("should point to the same skill in each agent folder", () => {
      const [codexCouncil] = adviseRequest(
        "Crie a tela de login",
        "codex",
      ).tools;
      const [claudeCouncil] = adviseRequest(
        "Crie a tela de login",
        "claude-code",
      ).tools;

      expect(codexCouncil?.location).toBe(
        ".agents/skills/will-council/SKILL.md",
      );
      expect(claudeCouncil?.location).toBe(
        ".claude/skills/will-council/SKILL.md",
      );
    });

    it("should point MCP servers to each agent config file", () => {
      const tools = adviseRequest(
        "Teste o formulário no navegador",
        "codex",
      ).tools;

      expect(tools.find((tool) => tool.name === "playwright")?.location).toBe(
        ".codex/config.toml",
      );
    });
  });
});
