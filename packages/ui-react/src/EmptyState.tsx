import { type ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
  variant = "default",
  context = "general",
}: {
  title: string;
  description: string;
  action?: ReactNode;
  variant?: "default" | "search" | "error";
  context?:
    | "general"
    | "vehicles"
    | "clients"
    | "orders"
    | "quotes"
    | "finance"
    | "appointments"
    | "inventory"
    | "search"
    | "filter";
}) {
  const paths = {
    general: "M5 7h14v12H5zM8 7V4h8v3M9 12h6",
    vehicles: "m4 10 2-5h12l2 5M3 10h18v8H3zM6 18v2m12-2v2M6 13h2m8 0h2",
    clients:
      "M16 20v-3a4 4 0 0 0-8 0v3M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M19 13a3 3 0 0 1 3 3v3",
    orders: "M8 4H5v17h14V4h-3M8 2h8v5H8zM8 11h8m-8 4h5",
    quotes: "M5 3h14v18l-3-2-4 2-4-2-3 2zM8 7h8m-8 4h8m-8 4h4",
    finance: "M3 6h18v13H3zM3 10h18M16 14h2M11 15a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
    appointments: "M4 5h16v16H4zM8 2v6m8-6v6M4 10h16m-12 4h3m2 3h3",
    inventory: "m3 7 9-5 9 5v11l-9 5-9-5zM3 7l9 5 9-5M12 12v11M7 4l10 6",
    search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0m-2 5 6 6",
    filter: "M3 4h18l-7 8v7l-4 2v-9z",
  };
  return (
    <div
      className="ui-empty-state"
      data-variant={variant}
      data-context={context}
    >
      <span className="ui-empty-state-mark" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="36"
          height="36"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
        >
          <path
            d={
              variant === "error"
                ? "M12 3 2 21h20zM12 9v5m0 3h.01"
                : paths[variant === "search" ? "search" : context]
            }
          />
        </svg>
      </span>
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  );
}
