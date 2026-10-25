import type { FC } from "react";

import { Button } from "../Button/Button.tsx";
import { Dot } from "../Dot/Dot.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { TOAST_DOT_TONES } from "./ToastViewport.constants.ts";
import { toastMessage, toastRecipe, toastViewport } from "./ToastViewport.css.ts";
import { useToastViewport } from "./ToastViewport.hook.ts";

export const ToastViewport: FC = () => {
  const model = useToastViewport();

  return (
    <div className={toastViewport} role="status" aria-live="polite">
      {model.toasts.map((toast) => (
        <div key={toast.id} className={toastRecipe({ tone: toast.tone })}>
          <Dot tone={TOAST_DOT_TONES[toast.tone]} />
          <span className={toastMessage}>{toast.message}</span>
          <Button tone="ghost" size="small" aria-label="Dismiss" onClick={model.handleDismissClick(toast.id)}>
            <Icon name="close" size="small" />
          </Button>
        </div>
      ))}
    </div>
  );
};
