import { FeedbackIcon } from "./FeedbackIcon";
import { useEffect, useEffectEvent } from "react";
import { IconButton } from "./IconButton";
export function Toast({
  open,
  title,
  message,
  kind = "info",
  onClose,
  duration = 4000,
}: {
  open: boolean;
  title: string;
  message: string;
  kind?: "info" | "success" | "warning" | "danger";
  onClose: () => void;
  duration?: number;
}) {
  const closeAfterTimeout = useEffectEvent(onClose);
  useEffect(() => {
    if (!open || duration <= 0) return;
    const timer = window.setTimeout(() => closeAfterTimeout(), duration);
    return () => window.clearTimeout(timer);
  }, [open, duration]);
  if (!open) return null;
  return (
    <div
      className="wl-react-toast"
      data-kind={kind}
      role={kind === "danger" ? "alert" : "status"}
    >
      <FeedbackIcon kind={kind} />
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
      <IconButton aria-label="Fechar mensagem" onClick={onClose} />
    </div>
  );
}
export function Skeleton({
  lines = 3,
  inline,
  variant = "text",
}: {
  lines?: number;
  /** "actions" reserves one full control per line on narrow screens. */
  variant?: "text" | "actions";
  inline?: "text" | "number" | "icon" | "media";
}) {
  if (inline)
    return (
      <span
        aria-hidden="true"
        className="wl-react-placeholder"
        data-shape={inline}
      />
    );
  return (
    <div
      className="wl-react-skeleton"
      data-variant={variant === "actions" ? variant : undefined}
      aria-hidden="true"
    >
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

export type LoadingStateProps = {
  label?: string;
  title?: string;
  lines?: number;
};
export function LoadingState({
  label = "Carregando informações…",
  title,
  lines = 5,
}: LoadingStateProps) {
  return (
    <section
      className="wl-react-loading-state"
      role="status"
      aria-label={label}
      aria-busy="true"
    >
      {title && <h1>{title}</h1>}
      <span className="wl-react-loading-label">{label}</span>
      <Skeleton lines={lines} />
    </section>
  );
}
