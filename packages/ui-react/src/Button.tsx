import {
  forwardRef,
  useRef,
  useState,
  useId,
  type ButtonHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ElementType,
} from "react";

import { FloatingLayer } from "./floating";
export type ButtonVariant = "primary" | "outline" | "text" | "quiet" | "danger";
export type ButtonSize = "small" | "medium" | "large";
type ButtonAppearance = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

function buttonClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  className: string,
) {
  return `ui-button ui-button--${variant} ui-button--${size} ${className}`.trim();
}

export type ButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "size"
> &
  ButtonAppearance & {
    loading?: boolean;
    loadingLabel?: string;
    disabledReason?: string;
    layout?: "default" | "leading" | "icon";
    tone?: "accent" | "danger";
  };
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "medium",
      loading = false,
      loadingLabel,
      disabledReason,
      layout = "default",
      tone,
      className = "",
      disabled,
      children,
      ...props
    },
    ref,
  ) {
    const anchor = useRef<HTMLSpanElement>(null);
    const id = useId();
    const contentId = id + "-loading-content";
    const [open, setOpen] = useState(false);
    const reason =
      disabledReason ??
      props.title ??
      (loading
        ? "Aguarde a conclusão da operação."
        : "Esta ação está indisponível no momento.");
    const button = (
      <button
        ref={ref}
        type="button"
        className={buttonClassName(variant, size, className)}
        data-wl-button-layout={layout === "default" ? undefined : layout}
        data-wl-button-tone={tone}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        aria-label={loading ? loadingLabel : undefined}
        aria-labelledby={
          loading && !loadingLabel && !props["aria-label"]
            ? contentId
            : undefined
        }
        {...props}
      >
        {loading ? (
          <>
            <span id={contentId} className="wl-react-button-loading-content">
              {children}
            </span>
            <span aria-hidden="true" className="wl-react-button-spinner" />
          </>
        ) : (
          children
        )}
      </button>
    );
    if (!disabled || loading) return button;
    return (
      <span className="wl-disabled-hint" ref={anchor}>
        {button}
        <button
          type="button"
          className="wl-disabled-explanation"
          aria-label={`Por que está indisponível? ${reason}`}
          onPointerEnter={() => setOpen(true)}
          onPointerLeave={(e) => {
            if (e.pointerType !== "touch") setOpen(false);
          }}
          onClick={(event) => {
            event.stopPropagation();
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
        />
        {open && (
          <FloatingLayer
            open
            anchorRef={anchor}
            onClose={() => setOpen(false)}
            id={id}
            role="tooltip"
            label={reason}
            placement="auto"
            align="center"
            className="wl-react-tooltip"
          >
            {reason}
          </FloatingLayer>
        )}
      </span>
    );
  },
);

export function ButtonLink<As extends ElementType = "a">({
  as,
  variant = "primary",
  size = "medium",
  className = "",
  ...props
}: ButtonAppearance & { as?: As } & Omit<
    ComponentPropsWithoutRef<As>,
    keyof ButtonAppearance | "as"
  >) {
  const Component: ElementType = as ?? "a";
  return (
    <Component
      {...props}
      className={buttonClassName(variant, size, className)}
    />
  );
}
