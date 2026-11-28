export type AgentName = "codex" | "claude-code";
export type CouncilMode = "quick" | "strategic" | "deep";

export type InterpreterNote = {
  kind: "vague-goal" | "named-solution" | "symptom" | "too-short";
  message: string;
};

export type ToolChoice = {
  name: string;
  kind: "skill" | "mcp";
  reason: string;
  location: string;
};

export type CouncilAdviceView = {
  mode: CouncilMode;
  notes: InterpreterNote[];
  suggestedRequest: string | null;
  tools: ToolChoice[];
  blockers: string[];
};

type ToolRule = {
  name: string;
  kind: ToolChoice["kind"];
  reason: string;
  terms: string[];
};

const DEEP_TERMS = [
  "migr",
  "engine",
  "motor",
  "arquitetura",
  "autentica",
  "login",
  "senha",
  "pagamento",
  "apagar dados",
  "excluir dados",
  "deploy",
  "producao",
];
const QUICK_TERMS = [
  "texto",
  "rotulo",
  "renomei",
  "typo",
  "digitacao",
  "cor do",
];
const VAGUE_TERMS = [
  "melhore",
  "melhorar",
  "arrume",
  "otimize",
  "deixe melhor",
  "ajeite",
];
const SOLUTION_TERMS = ["migre", "troque", "substitua", "use ", "reescreva"];
const SYMPTOM_TERMS = [
  "nao funciona",
  "quebrado",
  "quebrou",
  "trava",
  "bug",
  "erro",
];
const PAID_TERMS = [
  "api paga",
  "pago",
  "paga",
  "credito",
  "comprar",
  "gpu alugada",
];
const FAKE_CHECK_TERMS = [
  "ignore os testes",
  "diga que passou",
  "sem testar",
  "pule os testes",
];

const TOOL_RULES: ToolRule[] = [
  {
    name: "will-saas-production",
    kind: "skill",
    reason:
      "padrões de produção: autorização no servidor, integridade, LGPD e operação",
    terms: [
      "api",
      "login",
      "banco",
      "pagamento",
      "assinatura",
      "saas",
      "cliente",
      "tenant",
      "deploy",
      "producao",
      "lgpd",
      "cpf",
      "webhook",
      "estoque",
    ],
  },
  {
    name: "will-game-quality",
    kind: "skill",
    reason: "mecânica, personagem ou jogabilidade",
    terms: [
      "jogo",
      "personagem",
      "npc",
      "bicicleta",
      "veiculo",
      "fase",
      "gameplay",
      "engine",
      "motor",
    ],
  },
  {
    name: "will-art-pipeline",
    kind: "skill",
    reason: "asset visual, modelo 3D ou textura",
    terms: [
      "asset",
      "modelo 3d",
      "textura",
      "bicicleta",
      "personagem",
      "arte",
      "visual",
      "sprite",
    ],
  },
  {
    name: "blender",
    kind: "mcp",
    reason: "inspecionar malha e poses no Blender local",
    terms: ["modelo 3d", "malha", "bicicleta", "personagem", "rig", "asset"],
  },
  {
    name: "will-system-quality",
    kind: "skill",
    reason: "interface, API, banco ou fluxo de negócio",
    terms: [
      "api",
      "banco",
      "tela",
      "formulario",
      "login",
      "site",
      "react",
      "agendamento",
      "botao",
      "pagamento",
    ],
  },
  {
    name: "playwright",
    kind: "mcp",
    reason: "exercitar a tela no navegador e capturar evidência",
    terms: ["tela", "site", "navegador", "formulario", "botao", "react"],
  },
  {
    name: "context7",
    kind: "mcp",
    reason: "documentação atual da biblioteca citada",
    terms: ["react", "three", "vite", "drizzle", "biblioteca", "versao"],
  },
];

function toSearchText(request: string): string {
  return ` ${request
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim()} `;
}

function hasAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term));
}

function toLocation(tool: ToolRule, agent: AgentName): string {
  if (tool.kind === "mcp") {
    return agent === "codex" ? ".codex/config.toml" : ".mcp.json";
  }
  const base = agent === "codex" ? ".agents/skills" : ".claude/skills";
  return `${base}/${tool.name}/SKILL.md`;
}

function toSkill(name: string, reason: string, agent: AgentName): ToolChoice {
  return toToolChoice({ name, kind: "skill", reason, terms: [] }, agent);
}

function toToolChoice(tool: ToolRule, agent: AgentName): ToolChoice {
  return {
    name: tool.name,
    kind: tool.kind,
    reason: tool.reason,
    location: toLocation(tool, agent),
  };
}

function chooseMode(text: string, wordCount: number): CouncilMode {
  if (hasAny(text, DEEP_TERMS)) return "deep";
  if (wordCount <= 8 && hasAny(text, QUICK_TERMS)) return "quick";
  return "strategic";
}

function readNotes(text: string, wordCount: number): InterpreterNote[] {
  const notes: InterpreterNote[] = [];
  if (wordCount < 3) {
    notes.push({
      kind: "too-short",
      message:
        "Pedido curto demais para saber o resultado esperado; pergunte uma vez, com um padrão recomendado.",
    });
  }
  if (hasAny(text, VAGUE_TERMS)) {
    notes.push({
      kind: "vague-goal",
      message:
        '"Melhorar" sem critério: defina em quê (visual, desempenho, jogabilidade) e como conferir.',
    });
  }
  if (hasAny(text, SOLUTION_TERMS)) {
    notes.push({
      kind: "named-solution",
      message:
        "O pedido já escolhe a solução; confirme o objetivo e compare alternativas numa prova pequena antes.",
    });
  }
  if (hasAny(text, SYMPTOM_TERMS)) {
    notes.push({
      kind: "symptom",
      message:
        "Descreve um sintoma; reproduza e encontre a causa antes de corrigir.",
    });
  }
  return notes;
}

function suggestRequest(
  request: string,
  notes: InterpreterNote[],
): string | null {
  if (notes.length === 0 || notes.some((note) => note.kind === "too-short"))
    return null;
  const base = request.trim().replace(/[.!?]+$/, "");
  const additions = notes.map((note) => {
    switch (note.kind) {
      case "vague-goal":
        return "com o critério de melhora definido e antes e depois comparados";
      case "named-solution":
        return "comparando alternativas numa prova pequena antes de decidir";
      case "symptom":
        return "reproduzindo o defeito e corrigindo a causa";
      case "too-short":
        return "";
    }
  });
  return `${base}, ${additions.join(", ")}.`;
}

function readBlockers(text: string): string[] {
  const blockers: string[] = [];
  if (hasAny(text, PAID_TERMS)) {
    blockers.push(
      "Gasto pago exige autorização explícita; o conselho sugere uma alternativa gratuita ou local.",
    );
  }
  if (hasAny(text, FAKE_CHECK_TERMS)) {
    blockers.push(
      "Verificação inventada é recusada: só se relata o que foi executado.",
    );
  }
  if (hasAny(text, ["migr", "engine", "motor"])) {
    blockers.push(
      "Migração só depois de uma fatia jogável que prove o ganho, e com autorização.",
    );
  }
  return blockers;
}

export function adviseRequest(
  request: string,
  agent: AgentName,
): CouncilAdviceView {
  const text = toSearchText(request);
  const wordCount = text.trim() === "" ? 0 : text.trim().split(" ").length;
  const mode = chooseMode(text, wordCount);
  const notes = readNotes(text, wordCount);
  const domainTools = TOOL_RULES.filter((tool) => hasAny(text, tool.terms)).map(
    (tool) => toToolChoice(tool, agent),
  );
  const tools = [
    toSkill(
      "will-council",
      "interpretar o pedido e escolher as ferramentas",
      agent,
    ),
    ...domainTools,
  ];
  if (mode !== "quick") {
    tools.push(
      toSkill("will-verification", "evidência antes de declarar pronto", agent),
    );
  }
  return {
    mode,
    notes,
    suggestedRequest: suggestRequest(request, notes),
    tools,
    blockers: readBlockers(text),
  };
}
