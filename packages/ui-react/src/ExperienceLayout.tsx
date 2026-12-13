import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Button } from "./Button";

export type ExperienceLayoutProps = {
  brand: ReactNode;
  eyebrow: string;
  title: ReactNode;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  variant?: "arrival" | "missing" | "restricted";
  contained?: boolean;
  visual?: ReactNode;
  presentation?: "editorial" | "compact" | "immersive";
  legal?: ReactNode;
  highlights?: readonly string[];
};

/** A branded entry or recovery composition; it never owns authentication or navigation. */
export function ExperienceLayout({
  brand,
  eyebrow,
  title,
  description,
  children,
  footer,
  variant = "arrival",
  contained = false,
  visual,
  presentation = "editorial",
  legal,
  highlights,
}: ExperienceLayoutProps) {
  const [paused, setPaused] = useState(false);
  return (
    <div
      className="wl-react-experience"
      data-contained={contained || undefined}
      data-motion={paused ? "paused" : "playing"}
      data-variant={variant}
      data-cinematic={Boolean(visual) || undefined}
      data-presentation={presentation}
    >
      <aside className="wl-react-experience-story" aria-label="Apresentação">
        <div className="wl-react-experience-brand">{brand}</div>
        <div className="wl-react-experience-copy">
          <span className="wl-react-experience-eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
          <p>{description}</p>
          {highlights?.length ? (
            <ExperienceHighlights items={highlights} />
          ) : null}
        </div>
        {visual ? (
          <div className="wl-react-experience-scene">{visual}</div>
        ) : (
          <JourneyIllustration variant={variant} />
        )}
        <div className="wl-react-experience-story-footer">
          <span>{footer}</span>
          {!visual && (
            <Button
              variant="text"
              size="small"
              className="wl-react-motion-control"
              aria-pressed={paused}
              onClick={() => setPaused((value) => !value)}
            >
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                aria-hidden="true"
                fill="currentColor"
              >
                {paused ? (
                  <path d="m5 2 9 6-9 6z" />
                ) : (
                  <path d="M4 2h3v12H4zm5 0h3v12H9z" />
                )}
              </svg>
              {paused ? "Retomar animações" : "Pausar animações"}
            </Button>
          )}
        </div>
      </aside>
      <div className="wl-react-experience-content">
        <div className="wl-react-experience-body">
          {children}
          {legal && <div className="wl-react-experience-legal">{legal}</div>}
        </div>
      </div>
    </div>
  );
}

function ExperienceHighlights({ items }: { items: readonly string[] }) {
  const root = useRef<HTMLUListElement>(null);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  return (
    <ul
      ref={root}
      className="wl-react-experience-highlights"
      aria-label="Recursos do sistema"
      data-revealed={revealed}
    >
      {items.map((item, index) => (
        <li
          key={item}
          style={
            { "--wl-highlight-delay": `${index * 550}ms` } as CSSProperties
          }
        >
          <svg
            viewBox="0 0 20 20"
            width="18"
            height="18"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="8" stroke="currentColor" opacity=".4" />
            <path
              d="m6.5 10 2.2 2.3 4.8-4.6"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function JourneyIllustration({
  variant,
}: {
  variant: NonNullable<ExperienceLayoutProps["variant"]>;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <div className="wl-react-journey" aria-hidden="true">
      <svg viewBox="0 0 640 360" fill="none" focusable="false">
        <defs>
          <linearGradient
            id={`${id}-floor`}
            x1="320"
            y1="100"
            x2="320"
            y2="330"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#74d7cd" stopOpacity=".16" />
            <stop offset="1" stopColor="#74d7cd" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id={`${id}-glass`}
            x1="240"
            y1="155"
            x2="340"
            y2="210"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#b4f0e9" stopOpacity=".7" />
            <stop offset="1" stopColor="#338f8e" stopOpacity=".1" />
          </linearGradient>
        </defs>
        <path d="m38 220 282-150 282 150-282 137z" fill={`url(#${id}-floor)`} />
        <g stroke="#79c6bf" strokeOpacity=".12">
          <path d="m60 268 280-150m-210 182 280-150m-210 184 280-150M60 184l280 150M130 150l280 150M200 116l280 150" />
        </g>
        <path
          className="wl-react-journey-route"
          d="M-40 321 130 234q24-12 46 0l70 36q22 12 46 0l250-128q22-12 44 0l94 48"
          stroke="#89dfd4"
          strokeWidth="2"
          strokeDasharray="8 12"
        />
        <path d="m350 218 102-53V78l-102 53z" fill="#173d44" stroke="#477d80" />
        <path
          d="m350 131 102-53 92 48-101 53z"
          fill="#24565b"
          stroke="#6bb6b1"
        />
        <path d="m452 78 92 48v88l-92-49z" fill="#123239" stroke="#477d80" />
        <path d="m369 205 62-32v-62l-62 32z" fill="#0b242d" stroke="#6bb6b1" />
        <g className="wl-react-journey-door" stroke="#4c8584">
          <path d="m372 151 56-29m-56 41 56-29m-56 41 56-29m-56 41 56-29" />
        </g>
        <path
          d="m464 108 64 33v49l-64-34z"
          stroke="#477d80"
          strokeDasharray="3 6"
        />
        <g className="wl-react-journey-car">
          <ellipse
            cx="283"
            cy="263"
            rx="100"
            ry="18"
            fill="#06191f"
            opacity=".45"
          />
          <path
            d="m180 218 80-41 112 56-80 43-112-57z"
            fill="#1e555a"
            stroke="#91e0d5"
            strokeWidth="1.5"
          />
          <path
            d="m205 204 29-48 50-25 60 33 17 61-70 37z"
            fill="#2d7475"
            stroke="#91e0d5"
            strokeWidth="1.5"
          />
          <path
            d="m240 160 45-22 51 28-44 23z"
            fill={`url(#${id}-glass)`}
            stroke="#b4eee3"
          />
          <path
            d="m210 199 26-37 50 28 1 39z"
            fill="#10343e"
            stroke="#7ec7c3"
          />
          <path
            d="m300 192 40-21 13 49-51 27z"
            fill="#10343e"
            stroke="#7ec7c3"
          />
          <path
            d="m180 220 111 56v-17l-111-56z"
            fill="#397f7f"
            stroke="#91e0d5"
          />
          <path d="m291 259 81-43v17l-81 43z" fill="#123d47" stroke="#91e0d5" />
          <ellipse
            cx="213"
            cy="243"
            rx="11"
            ry="17"
            transform="rotate(-23 213 243)"
            fill="#0c222b"
            stroke="#8fc9c5"
            strokeWidth="3"
          />
          <ellipse
            cx="327"
            cy="255"
            rx="11"
            ry="17"
            transform="rotate(23 327 255)"
            fill="#0c222b"
            stroke="#8fc9c5"
            strokeWidth="3"
          />
          <path
            className="wl-react-journey-lights"
            d="m185 212 22 11m55 29 23 11"
            stroke="#e8fcca"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="m234 185 10 5m75 23 10-5"
            stroke="#b2e7df"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g className="wl-react-journey-signal">
          <path d="m118 83 42 22v51l-42-22z" fill="#173d44" stroke="#8ddacf" />
          {variant === "arrival" ? (
            <path
              d="m127 114 8 12 17-13"
              stroke="#b5edac"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : variant === "missing" ? (
            <path
              d="m128 116 20 10m-7-15 7 15-7 7"
              stroke="#ffdc91"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <>
              <path
                d="m130 116 18 9v15l-18-9z"
                stroke="#b4d7ff"
                strokeWidth="2"
              />
              <path
                d="M134 118v-6q0-8 10-2v13"
                stroke="#b4d7ff"
                strokeWidth="2"
              />
            </>
          )}
          <path d="M139 146v51" stroke="#5e9c9c" strokeWidth="2" />
        </g>
        <g fill="#b8f3e7">
          <circle className="wl-react-journey-beacon" cx="452" cy="68" r="4" />
          <circle cx="95" cy="230" r="3" />
          <circle cx="548" cy="271" r="2" />
        </g>
        {variant !== "arrival" && (
          <text
            x="457"
            y="239"
            fill={variant === "missing" ? "#ffdc91" : "#b4d7ff"}
            fontSize="54"
            fontWeight="700"
            letterSpacing="-3"
          >
            {variant === "missing" ? "404" : "403"}
          </text>
        )}
      </svg>
    </div>
  );
}
