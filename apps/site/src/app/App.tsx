import {
  FloatingExample,
  ScheduleExample,
} from "../features/catalog/InteractiveExamples";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import themes from "@will-labs/tokens/themes.json";
import {
  Button,
  IconButton,
  Modal,
  TextField,
  useScrollbars,
} from "@will-labs/ui-react";
import { ComponentCatalog } from "../features/catalog/ComponentCatalog";
import { LabDesign } from "../pages/LabDesign";
import { LabAiStudio } from "../features/ai-studio/LabAiStudio";
import { FlowDemo } from "../features/flow-demo/FlowDemo";
import { AdvancedCatalog } from "../features/catalog/AdvancedCatalog";
import {
  FoundationCatalog,
  foundationIds,
} from "../features/catalog/FoundationCatalog";
import {
  StructureNavigationCatalog,
  structureNavigationIds,
} from "../features/catalog/StructureNavigationCatalog";
import { FormsCatalog, formIds } from "../features/catalog/FormsCatalog";
import {
  FeedbackCatalog,
  feedbackIds,
} from "../features/catalog/FeedbackCatalog";
import { LayersCatalog, layerIds } from "../features/catalog/LayersCatalog";
import {
  DataFlowCatalog,
  dataFlowIds,
} from "../features/catalog/DataFlowCatalog";
import { GuideUsage } from "../pages/GuideUsage";
import { FirstPhaseGuide } from "../pages/FirstPhaseGuide";
import { CaseStudy } from "../pages/CaseStudy";

type Theme = keyof typeof themes;
const SEARCH_DEBOUNCE_MS = 250;
const themeNames: Record<Theme, string> = {
  paper: "Papel claro",
  "plum-light": "Ameixa clara",
  "plum-dark": "Ameixa escura",
  "coral-light": "Coral claro",
  "coral-dark": "Coral escuro",
  "ocean-light": "Oceano claro",
  "ocean-dark": "Oceano escuro",
  "graphite-light": "Grafite claro",
  "graphite-dark": "Grafite escuro",
  forest: "Floresta escura",
  "petrol-light": "Petróleo claro",
  "petrol-dark": "Petróleo escuro",
  "indigo-light": "Índigo claro",
  "indigo-dark": "Índigo escuro",
  "amber-light": "Âmbar claro",
  "amber-dark": "Âmbar escuro",
};
const themeFamilies = [
  { name: "Essenciais", variants: ["paper", "forest"] },
  { name: "Petróleo", variants: ["petrol-light", "petrol-dark"] },
  { name: "Índigo", variants: ["indigo-light", "indigo-dark"] },
  { name: "Âmbar", variants: ["amber-light", "amber-dark"] },
  { name: "Ameixa", variants: ["plum-light", "plum-dark"] },
  { name: "Coral", variants: ["coral-light", "coral-dark"] },
  { name: "Oceano", variants: ["ocean-light", "ocean-dark"] },
  { name: "Grafite", variants: ["graphite-light", "graphite-dark"] },
] as const satisfies readonly { name: string; variants: readonly Theme[] }[];

const groups: { title: string; links: [string, string][] }[] = [
  {
    title: "Guia",
    links: [
      ["Visão geral", "inicio"],
      ["Como usar", "guia-uso"],
      ["Estudo de caso", "estudo-de-caso"],
      ["Exemplos de integração", "componentes"],
      ["Lab de design", "lab-design"],
      ["Lab de IA: AI Studio", "lab-ai-studio"],
      ["Fluxos", "fluxos"],
    ],
  },
  {
    title: "Fundamentos",
    links: [
      ["Cores", "cores"],
      ["Tipografia", "tipografia"],
      ["Espaçamento", "ritmo"],
      ["Dimensões", "dimensoes"],
      ["Movimento", "movimento"],
      ["Acessibilidade", "acessibilidade"],
      ["Grid responsivo", "comp-grid"],
      ["Estados e validação", "comp-states"],
      ["Em contexto", "contexto"],
    ],
  },
  {
    title: "Estrutura",
    links: [
      ["Card", "comp-card"],
      ["Divider", "comp-divider"],
      ["Barra de rolagem", "comp-scrollbar"],
      ["Header e footer", "comp-shell"],
    ],
  },
  {
    title: "Ações e navegação",
    links: [
      ["Botões", "comp-botoes"],
      ["Link", "comp-link"],
      ["Abas", "comp-tabs"],
      ["Accordion", "comp-accordion"],
      ["Colapsável", "comp-collapsible"],
      ["Breadcrumb", "comp-breadcrumb"],
      ["Stepper", "comp-stepper"],
      ["Atalhos", "comp-shortcuts"],
    ],
  },
  {
    title: "Formulários",
    links: [
      ["Campo base", "comp-campo"],
      ["Campos de texto", "comp-input-texto"],
      ["Textarea", "comp-textarea"],
      ["Número", "comp-number"],
      ["Data", "comp-date"],
      ["Hora", "comp-time"],
      ["Data e hora", "comp-datetime"],
      ["Calendário", "comp-calendar"],
      ["Agenda de eventos", "comp-schedule"],
      ["Select", "comp-select"],
      ["Checkbox e rádio", "comp-select-options"],
      ["Multiselect", "comp-multiselect-tags"],
      ["Switch", "comp-switch"],
      ["Upload de arquivos", "comp-upload"],
    ],
  },
  {
    title: "Feedback",
    links: [
      ["Feedback", "comp-feedback"],
      ["Avisos", "comp-alert"],
      ["Banner", "comp-banner"],
      ["Toast", "comp-toast"],
      ["Barra de progresso", "comp-progress"],
      ["Empty state", "comp-empty"],
      ["Skeleton", "comp-skeleton"],
      ["Etiquetas", "comp-tags"],
    ],
  },
  {
    title: "Camadas",
    links: [
      ["Popover", "comp-popover"],
      ["Painel flutuante", "comp-floating-panel"],
      ["Dropdown", "comp-dropdown"],
      ["Menu de contexto", "comp-context-menu"],
      ["Tooltip", "comp-tooltip"],
      ["Modal", "comp-modal"],
      ["Drawer", "comp-drawer"],
    ],
  },
  {
    title: "Dados e conteúdo",
    links: [
      ["Tabela", "comp-table"],
      ["Código e dados", "comp-code-table"],
      ["Diagrama", "comp-diagram"],
      ["Avatar", "comp-avatar"],
      ["Imagem", "comp-image"],
      ["Carrossel de cards", "comp-slider"],
      ["Comparação de autorização", "comp-comparison"],
    ],
  },
  {
    title: "Fluxos compostos",
    links: [
      ["Wizard", "comp-wizard"],
      ["Página de Lab", "comp-labpage"],
    ],
  },
];

function normalizeSearch(value: string) {
  return value.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function themeAttributes(theme: Theme): { palette: string; tone: string } {
  const [palette, tone] = theme.split("-");
  if (palette && tone) return { palette, tone };
  return theme === "forest"
    ? { palette: "forest", tone: "dark" }
    : { palette: "paper", tone: "light" };
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const { palette, tone } = themeAttributes(theme);
  root.setAttribute("data-theme", tone);
  root.setAttribute("data-palette", palette);
  localStorage.setItem("wl-react-theme-choice", theme);
}
function ThemePicker({
  value,
  onChange,
}: {
  value: Theme;
  onChange: (theme: Theme) => void;
}) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const family = themeFamilies[index] ?? themeFamilies[0];
  const step = (direction: number) =>
    setIndex(
      (current) =>
        (current + direction + themeFamilies.length) % themeFamilies.length,
    );
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      if (root.current?.contains(document.activeElement))
        trigger.current?.focus();
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const current = themes[value];
  return (
    <div className="site-theme-picker" ref={root}>
      <span id="site-theme-label">Tema</span>
      <Button
        variant="text"
        className="site-theme-trigger"
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="site-theme-options"
        aria-labelledby="site-theme-label site-theme-current"
        onClick={() => {
          if (!open)
            setIndex(
              themeFamilies.findIndex(({ variants }) =>
                variants.some((variant) => variant === value),
              ),
            );
          setOpen(!open);
        }}
      >
        <span
          className="site-theme-swatch"
          style={{
            background: `linear-gradient(135deg, ${current.accent} 0 49%, ${current.muted} 51% 100%)`,
          }}
        />
        <span id="site-theme-current">{themeNames[value]}</span>
        <svg
          className="site-theme-chevron"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path
            d="m4 6 4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </Button>
      {open && (
        <div
          className="site-theme-options"
          id="site-theme-options"
          role="group"
          aria-label="Escolha um tema"
        >
          <div className="site-theme-family">
            <Button
              variant="text"
              layout="icon"
              size="small"
              aria-label="Família anterior"
              onClick={() => step(-1)}
            >
              <svg
                viewBox="0 0 16 16"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m10 3-5 5 5 5" />
              </svg>
            </Button>
            <h2>
              <span role="status">{family.name}</span>
            </h2>
            <Button
              variant="text"
              layout="icon"
              size="small"
              aria-label="Próxima família"
              onClick={() => step(1)}
            >
              <svg
                viewBox="0 0 16 16"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 3 5 5-5 5" />
              </svg>
            </Button>
          </div>
          <div className="site-theme-grid">
            {family.variants.map((key, variant) => {
              const option = themes[key];
              return (
                <Button
                  variant="text"
                  type="button"
                  key={key}
                  aria-label={themeNames[key]}
                  aria-pressed={key === value}
                  onClick={() => {
                    onChange(key);
                    setOpen(false);
                    trigger.current?.focus();
                  }}
                >
                  <span
                    className="site-theme-sample"
                    aria-hidden="true"
                    style={{
                      background: option.bg,
                      borderColor: option.border,
                      color: option.text,
                    }}
                  >
                    <span
                      className="site-theme-sample-sidebar"
                      style={{ background: option.muted }}
                    >
                      <span style={{ background: option.accent }} />
                      <span style={{ background: option.secondary }} />
                      <span style={{ background: option.secondary }} />
                    </span>
                    <span
                      className="site-theme-sample-content"
                      style={{ background: option.surface }}
                    >
                      <span className="site-theme-sample-type">Aa</span>
                      <span
                        className="site-theme-sample-line"
                        style={{ background: option.secondary }}
                      />
                      <span
                        className="site-theme-sample-action"
                        style={{ background: option.accent }}
                      />
                    </span>
                  </span>
                  <span className="site-theme-variant">
                    {key === "paper" || key === "forest"
                      ? themeNames[key]
                      : variant === 0
                        ? "Claro"
                        : "Escuro"}
                    {key === value && (
                      <span className="site-theme-check" aria-hidden="true">
                        ✓
                      </span>
                    )}
                  </span>
                </Button>
              );
            })}
          </div>
          <div
            className="site-theme-palettes"
            role="group"
            aria-label="Famílias de cores"
          >
            {themeFamilies.map(({ name, variants }, familyIndex) => (
              <Button
                key={name}
                variant="text"
                layout="icon"
                size="small"
                aria-label={name}
                aria-pressed={index === familyIndex}
                title={name}
                onClick={() => setIndex(familyIndex)}
              >
                <span
                  aria-hidden="true"
                  style={{
                    background: `linear-gradient(135deg, ${themes[variants[0]].accent} 50%, ${themes[variants[1]].accent} 50%)`,
                  }}
                />
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
const Playground = lazy(() => import("../features/catalog/Playground"));
export function App() {
  useScrollbars();
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("wl-react-theme-choice");
    return saved && saved in themes ? (saved as Theme) : "amber-dark";
  });
  const [route, setRoute] = useState(() => location.hash.slice(1) || "inicio");
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isComposingSearch, setIsComposingSearch] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const shortcutTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => applyTheme(theme), [theme]);
  useEffect(() => {
    if (isComposingSearch) return;
    const timeout = window.setTimeout(() => {
      setSearchQuery(normalizeSearch(searchValue));
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [searchValue, isComposingSearch]);
  useEffect(() => {
    const update = () => {
      setRoute(location.hash.slice(1) || "inicio");
      setMenuOpen(false);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const visibleGroups = searchQuery
    ? groups
        .map((group) => ({
          ...group,
          links: group.links.filter(([label]) =>
            normalizeSearch(label).includes(searchQuery),
          ),
        }))
        .filter((group) => group.links.length > 0)
    : groups;
  const resultCount = visibleGroups.reduce(
    (count, group) => count + group.links.length,
    0,
  );
  return (
    <div className="site-shell">
      <aside
        className="site-sidebar"
        data-open={menuOpen}
        aria-label="Navegação do design system"
      >
        <a className="site-brand" href="#inicio">
          will labs <small>design system / v1</small>
        </a>
        <nav id="site-nav" aria-label="Índice do design system">
          <div
            role="status"
            className={resultCount ? "ui-visually-hidden" : undefined}
          >
            {searchQuery && (
              <p>
                {resultCount === 0
                  ? "Nenhum item encontrado."
                  : `${resultCount} ${resultCount === 1 ? "item encontrado" : "itens encontrados"}.`}
              </p>
            )}
          </div>
          {visibleGroups.map((group) => (
            <details
              className="site-nav-group"
              open
              key={`${group.title}:${searchQuery}`}
            >
              <summary>
                {group.title}
                <svg
                  viewBox="0 0 12 12"
                  width="11"
                  height="11"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m2 4 4 4 4-4" />
                </svg>
              </summary>
              {group.links.map(([label, id]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={route === id ? "page" : undefined}
                >
                  {label}
                </a>
              ))}
            </details>
          ))}
        </nav>
      </aside>
      {menuOpen && (
        <button
          className="site-menu-backdrop"
          aria-label="Fechar menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <div className="site-main">
        <header className="site-toolbar">
          <span>WILL LABS / GUIA DE INTERFACE</span>
          <div className="site-toolbar-search" role="search">
            <TextField
              ref={searchInput}
              label="Pesquisar no menu lateral"
              labelHidden
              type="search"
              placeholder="Pesquisar no menu lateral"
              aria-controls="site-nav"
              value={searchValue}
              onChange={(event) => setSearchValue(event.currentTarget.value)}
              onCompositionStart={() => setIsComposingSearch(true)}
              onCompositionEnd={(event) => {
                setSearchValue(event.currentTarget.value);
                setIsComposingSearch(false);
              }}
            />
            {searchValue && (
              <IconButton
                type="button"
                className="site-search-clear"
                aria-label="Limpar busca"
                size="small"
                onClick={() => {
                  setSearchValue("");
                  setSearchQuery("");
                  searchInput.current?.focus();
                }}
              />
            )}
          </div>
          <div className="site-toolbar-actions">
            <ThemePicker value={theme} onChange={setTheme} />
            <button
              className="site-mobile-toggle"
              type="button"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((state) => !state)}
            >
              Menu
            </button>
            <Button
              ref={shortcutTrigger}
              variant="outline"
              onClick={() => setShortcutsOpen(true)}
            >
              {" "}
              ? Atalhos
            </Button>
          </div>
        </header>
        <main>
          <div className="site-view" data-view={route}>
            {route === "comp-schedule" ? (
              <ScheduleExample />
            ) : route === "comp-floating-panel" ? (
              <FloatingExample />
            ) : foundationIds.includes(route) ? (
              <FoundationCatalog view={route} />
            ) : structureNavigationIds.includes(route) ? (
              <StructureNavigationCatalog view={route} />
            ) : formIds.includes(route) ? (
              <FormsCatalog view={route} />
            ) : feedbackIds.includes(route) ? (
              <FeedbackCatalog view={route} />
            ) : layerIds.includes(route) ? (
              <LayersCatalog view={route} />
            ) : dataFlowIds.includes(route) ? (
              <DataFlowCatalog view={route} />
            ) : route === "estudo-de-caso" ? (
              <CaseStudy />
            ) : route === "guia-uso" ? (
              <GuideUsage />
            ) : route === "lab-design" ? (
              <LabDesign />
            ) : route === "lab-ai-studio" ? (
              <LabAiStudio />
            ) : route === "fluxos" ? (
              <FlowDemo />
            ) : route === "avancados" ? (
              <AdvancedCatalog />
            ) : (
              <ComponentCatalog
                view={route === "componentes" ? "componentes" : "inicio"}
              />
            )}
            <FirstPhaseGuide view={route} />
            {route.startsWith("comp-") && (
              <Suspense
                fallback={<p role="status">Carregando propriedades…</p>}
              >
                <Playground key={route} view={route} />
              </Suspense>
            )}
          </div>
        </main>
        <footer className="site-footer">
          <span>Will Labs · Interface de referência</span>
          <span>Escala de 4 px · Componentes reutilizados entre os Labs</span>
        </footer>
      </div>
      <Modal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        title="Atalhos do laboratório"
        triggerRef={shortcutTrigger}
        footer={
          <Button onClick={() => setShortcutsOpen(false)}>Entendi</Button>
        }
      >
        <p>
          <kbd>Esc</kbd> fecha menus, seletores e janelas.
        </p>
        <p>
          <kbd>Tab</kbd> percorre os controles interativos.
        </p>
      </Modal>
    </div>
  );
}
