import { Button, type ButtonProps } from "react-aria-components";
import type { Ref } from "react";

type Variant = "secondary" | "primary" | "quiet" | "danger" | "icon" | "soft";
const variants: Record<Variant, string> = {
  secondary: "m-button",
  primary: "m-button primary",
  quiet: "m-textbutton",
  danger: "m-button danger",
  icon: "m-iconbutton",
  soft: "m-button soft",
};

/** Shared action appearance; React Aria continues to own interaction and focus. */
export function ActionButton({ variant = "secondary", className, type = "button", ref, ...props }:
  ButtonProps & { variant?: Variant; ref?: Ref<HTMLButtonElement> }) {
  return <Button {...props} ref={ref} type={type} className={state =>
    [variants[variant], typeof className === "function" ? className(state) : className].filter(Boolean).join(" ")
  } />;
}
