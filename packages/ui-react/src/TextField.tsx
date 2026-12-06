import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { FieldLabel, ValidationMessage } from "./validation";
import { type ButtonSize } from "./Button";

export type TextFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> & {
  label: string;
  help?: string | undefined;
  error?: string | undefined;
  size?: ButtonSize;
  labelHidden?: boolean;
  showRequired?: boolean;
  leadingIcon?: ReactNode;
};
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    {
      label,
      help,
      error,
      id,
      size = "medium",
      className = "",
      labelHidden = false,
      showRequired = false,
      leadingIcon,
      ...props
    },
    ref,
  ) {
    const generated = useId();
    const controlId = id || generated;
    const messageId = `${controlId}-message`;
    return (
      <div className={`ui-field ${labelHidden ? "wl-react-field-inline" : ""}`}>
        <FieldLabel
          htmlFor={controlId}
          hidden={labelHidden}
          required={showRequired && Boolean(props.required)}
        >
          {label}
        </FieldLabel>
        <div
          className={`ui-input-shell ${leadingIcon ? "wl-react-input-adorned" : ""}`}
        >
          {leadingIcon && (
            <span className="wl-react-input-icon" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={controlId}
            className={`ui-input ui-input--${size} ${className}`.trim()}
            {...props}
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={
              [props["aria-describedby"], error || help ? messageId : undefined]
                .filter(Boolean)
                .join(" ") || undefined
            }
          />
        </div>
        <ValidationMessage id={messageId} error={error} help={help} />
      </div>
    );
  },
);
