import { FeedbackIcon } from "./FeedbackIcon";
import { type ReactNode } from "react";

import { IconButton } from "./IconButton";

export function Banner({
  title,
  children,
  kind = "info",
  onDismiss,
}: {
  onDismiss?: () => void;
  title: string;
  children: ReactNode;
  kind?: "info" | "success" | "warning" | "danger";
}) {
  return (
    <div
      className="ui-notice ui-banner"
      data-kind={kind}
      role={kind === "danger" ? "alert" : "status"}
    >
      <FeedbackIcon kind={kind} />
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
      {onDismiss && (
        <IconButton
          size="small"
          aria-label={`Fechar ${title}`}
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
