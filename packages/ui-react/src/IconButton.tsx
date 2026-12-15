import { forwardRef, type ReactNode } from "react";
import { Button, type ButtonProps } from "./Button";

export type IconButtonProps = Omit<ButtonProps, "children"> & {
  "aria-label": string;
  icon?: ReactNode;
};
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton({ icon, className = "", ...props }, ref) {
    return (
      <Button
        ref={ref}
        variant="text"
        layout="icon"
        className={`ui-icon-button ${className}`.trim()}
        {...props}
      >
        <span className="ui-icon-button-glyph" aria-hidden="true">
          {icon === undefined ? (
            <svg
              width="1em"
              height="1em"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              focusable="false"
            >
              <path d="m4 4 8 8m0-8-8 8" />
            </svg>
          ) : (
            icon
          )}
        </span>
      </Button>
    );
  },
);
