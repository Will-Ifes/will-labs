import { type CSSProperties, type ReactNode } from "react";
import { Button } from "./Button";

type TagTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger"
  | "accent"
  | "plum"
  | "ocean";

const customTones: Partial<Record<TagTone, string>> = {
  accent: "var(--wl-accent)",
  plum: "light-dark(#81346c, #f0a8db)",
  ocean: "light-dark(#145b88, #9ad4ff)",
};

export function Tag({
  children,
  tone = "neutral",
  avatar,
  onRemove,
}: {
  children: ReactNode;
  tone?: TagTone;
  avatar?: string;
  onRemove?: () => void;
}) {
  const customTone = customTones[tone];
  return (
    <span
      className="ui-tag"
      data-tone={tone}
      style={
        customTone
          ? ({ "--wl-notice-tone": customTone } as CSSProperties)
          : undefined
      }
    >
      {avatar && (
        <span className="ui-tag-avatar" aria-hidden="true">
          {avatar}
        </span>
      )}
      <span className="ui-tag-label">{children}</span>
      {onRemove && (
        <Button
          variant="text"
          size="small"
          className="ui-tag-remove"
          aria-label={`Remover ${typeof children === "string" ? children : "etiqueta"}`}
          onClick={onRemove}
        >
          ×
        </Button>
      )}
    </span>
  );
}
