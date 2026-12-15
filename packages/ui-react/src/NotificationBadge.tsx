import type { ReactNode } from "react";

export function NotificationBadge({
  count,
  max = 99,
  children,
}: {
  count: number;
  max?: number;
  children: ReactNode;
}) {
  return (
    <span className="wl-notification-badge">
      <span className="wl-notification-badge-anchor">{children}</span>
      {count > 0 && (
        <span className="wl-notification-badge-count" aria-hidden="true">
          {count > max ? `${max}+` : count}
        </span>
      )}
    </span>
  );
}
