import type { ButtonHTMLAttributes, FC } from "react";

import { Spinner } from "../Spinner/Spinner.tsx";
import { buttonRecipe } from "./Button.css.ts";

export type ButtonTone = "primary" | "secondary" | "danger" | "ghost";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  readonly tone?: ButtonTone;
  readonly size?: "regular" | "small" | "icon";
  /** Shows a spinner and keeps the button disabled while its action runs. */
  readonly isBusy?: boolean;
};

export const Button: FC<ButtonProps> = ({ tone, size, type, isBusy, disabled, children, ...buttonProps }) => (
  <button {...buttonProps} type={type ?? "button"} disabled={(disabled ?? false) || (isBusy ?? false)} aria-busy={isBusy} className={buttonRecipe({ tone, size })}>
    {isBusy === true ? <Spinner /> : null}
    {children}
  </button>
);
