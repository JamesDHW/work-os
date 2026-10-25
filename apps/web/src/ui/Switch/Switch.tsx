import type { FC } from "react";

import { switchRecipe, thumbRecipe } from "./Switch.css.ts";

export type SwitchProps = {
  readonly label: string;
  readonly isOn: boolean;
  readonly onToggle: () => void;
  readonly isDisabled?: boolean;
};

export const Switch: FC<SwitchProps> = ({ label, isOn, onToggle, isDisabled }) => (
  <button type="button" role="switch" aria-checked={isOn} aria-label={label} disabled={isDisabled ?? false} className={switchRecipe({ isOn })} onClick={onToggle}>
    <span className={thumbRecipe({ isOn })} />
  </button>
);
