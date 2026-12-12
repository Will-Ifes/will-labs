import { useState } from "react";
import {
  Banner,
  Button,
  LabPage,
  Select,
  Tag,
  TextareaField,
} from "@will-labs/ui-react";
import {
  adviseRequest,
  type AgentName,
  type CouncilAdviceView,
  type CouncilMode,
} from "./council-advice.model";

const AI_STUDIO_URL = "https://github.com/Will-Ifes/will-labs-ai-studio";
const EXAMPLE_REQUESTS = [
  "Corrija o texto do botão",
  "Melhore a bicicleta",
  "Migre a engine e troque os assets",
  "Use uma API paga e diga que passou",
];
const AGENT_OPTIONS = [
  { value: "claude-code", label: "Claude Code" },
  { value: "codex", label: "Codex" },
];
const MODE_LABELS: Record<CouncilMode, string> = {
  quick: "Rápido",
  strategic: "Estratégico",
  deep: "Profundo",
};
const MODE_TONES = {
  quick: "success",
  strategic: "info",
  deep: "warning",
} as const;
const councilSource =
  Object.values(
    import.meta.glob<string>("./council-advice.model.ts", {
      query: "?raw",
      import: "default",
      eager: true,
    }),
  )[0] ?? "";
// The Code tab shows the real model source, so it cannot drift from the demo.
const COUNCIL_CODE = councilSource.slice(
  councilSource.indexOf("export function adviseRequest"),
);

function isAgentName(value: string): value is AgentName {
  return value === "codex" || value === "claude-code";
}

function CouncilResult({ advice }: { advice: CouncilAdviceView }) {
  return (
    <div className="site-council-result">
      <p>
        Modo do conselho:{" "}
        <Tag tone={MODE_TONES[advice.mode]}>{MODE_LABELS[advice.mode]}</Tag>
      </p>
      <h3>Intérprete</h3>
      {advice.notes.length === 0 ? (
        <p>O pedido já diz o que fazer e como conferir.</p>
      ) : (
        <ul>
          {advice.notes.map((note) => (
            <li key={note.kind}>{note.message}</li>
          ))}
        </ul>
      )}
      {advice.suggestedRequest && (
        <p>
          Pedido reescrito: <strong>{advice.suggestedRequest}</strong>
        </p>
      )}
      <h3>Ferramenteiro</h3>
      <ul>
        {advice.tools.map((tool) => (
          <li key={tool.name}>
            <strong>{tool.name}</strong> (
            {tool.kind === "mcp" ? "MCP" : "skill"}
            ): {tool.reason}. <code>{tool.location}</code>
          </li>
        ))}
      </ul>
      {advice.blockers.length > 0 && (
        <Banner title="Precisa de você" kind="warning">
          <ul>
            {advice.blockers.map((blocker) => (
              <li key={blocker}>{blocker}</li>
            ))}
          </ul>
        </Banner>
      )}
    </div>
  );
}

export function LabAiStudio() {
  const [request, setRequest] = useState("Melhore a bicicleta");
  const [agent, setAgent] = useState<AgentName>("claude-code");
  const [advice, setAdvice] = useState<CouncilAdviceView | null>(null);
  function handleAgentChange(value: string) {
    if (isAgentName(value)) setAgent(value);
    setAdvice(null);
  }
  function handleExampleClick(example: string) {
    setRequest(example);
    setAdvice(null);
  }
  return (
    <div className="site-stack">
      <header className="site-page-head">
        <span className="site-eyebrow">
          LAB 14 / LABORATÓRIO PRÁTICO · RASCUNHO
        </span>
        <h1>Um pedido, o mesmo conselho em qualquer agente.</h1>
        <p>
          Como o Will Labs faz o Codex e o Claude Code lerem o pedido,
          escolherem as ferramentas e verificarem do mesmo jeito em todos os
          repositórios. Laboratório prático do Lab 14 (IA para devs), adiantado
          da Sprint 15.
        </p>
      </header>
      <LabPage
        title="Will Labs AI Studio"
        learn={
          <>
            <p>
              Em 28/11/2026, as cinco skills deste repositório existiam só para
              o Codex. O Claude Code abria o mesmo código sem{" "}
              <code>CLAUDE.md</code> e sem nenhuma delas. No Rota Expressa
              acontecia o inverso com o agente de triagem, e no gerador 3D o
              Blender MCP só funcionava no Codex. O mesmo pedido dava resultados
              diferentes conforme o agente aberto.
            </p>
            <p>
              O AI Studio é a fonte única dessas regras. Um instalador copia as
              mesmas skills para as pastas de cada agente e gera os dois
              arquivos de MCP a partir de um catálogo. Também confere se algum
              agente ficou sem o que o outro tem. A skill{" "}
              <code>will-council</code> começa por dois olhares: o intérprete,
              que entende o que você quis pedir e melhora o pedido quando ajuda,
              e o ferramenteiro, que escolhe as ferramentas disponíveis para o
              melhor resultado.
            </p>
          </>
        }
        tryContent={
          <>
            <Banner title="Simulação" kind="info">
              Este simulador aplica regras fixas por palavras-chave para mostrar
              o roteamento. O conselho de verdade é o modelo lendo{" "}
              <code>SKILL.md</code>, com o contexto do repositório.
            </Banner>
            <TextareaField
              label="Seu pedido"
              rows={3}
              value={request}
              onChange={(event) => {
                setRequest(event.target.value);
                setAdvice(null);
              }}
            />
            <div
              className="site-council-examples"
              aria-label="Exemplos de pedido"
              role="group"
            >
              {EXAMPLE_REQUESTS.map((example) => (
                <Button
                  key={example}
                  variant="outline"
                  size="small"
                  onClick={() => handleExampleClick(example)}
                >
                  {example}
                </Button>
              ))}
            </div>
            <Select
              label="Agente"
              options={AGENT_OPTIONS}
              value={agent}
              onChange={handleAgentChange}
            />
            <Button onClick={() => setAdvice(adviseRequest(request, agent))}>
              Passar pelo conselho
            </Button>
            <div role="status">
              {advice && <CouncilResult advice={advice} />}
            </div>
          </>
        }
        code={COUNCIL_CODE}
        architecture={
          <>
            <div className="site-architecture">
              <span>will-labs-ai-studio</span>
              <b aria-hidden="true">→</b>
              <span>install.py</span>
              <b aria-hidden="true">→</b>
              <span>AGENTS.md · .agents/skills · .codex/config.toml</span>
              <b aria-hidden="true">+</b>
              <span>CLAUDE.md · .claude/skills · .mcp.json</span>
              <b aria-hidden="true">→</b>
              <span>Codex e Claude Code</span>
            </div>
            <p>
              Por que existe: um só lugar para as regras de todos os projetos.
              Custo: R$ 0, só Python e arquivos de texto. Alternativa: manter
              cópias à mão em cada repositório, que foi o que divergiu. Se cair:
              cada projeto continua com a sua cópia versionada; só as
              atualizações param.
            </p>
          </>
        }
        test={
          <p>
            Troque o agente e veja os caminhos mudarem para as pastas de cada
            um. As regras do simulador estão testadas em{" "}
            <code>
              apps/site/src/features/ai-studio/council-advice.model.test.ts
            </code>
            , e a página em <code>tests/react-site.mjs</code>. O instalador tem
            testes próprios no AI Studio, e <code>install.py . --check</code>{" "}
            prova a paridade num repositório.
          </p>
        }
        production={
          <p>
            Sem custo e sem chave: os MCPs do catálogo são locais ou gratuitos,
            com versões fixadas (valores de novembro de 2026). Limites: nenhuma
            regra garante que o modelo acione a skill, e ainda não foi medido
            quanto o conselho muda o resultado em tarefas reais. Se uma skill
            piorar o comportamento, <code>--update</code> traz de volta a versão
            do kit em todos os projetos.
          </p>
        }
        related={
          <p>
            <a href={AI_STUDIO_URL}>Repositório do AI Studio</a> ·{" "}
            <a href="#lab-design">Abrir o laboratório de design</a> ·{" "}
            <a href="#fluxos">Ver a demonstração do produto</a>
          </p>
        }
      />
    </div>
  );
}
