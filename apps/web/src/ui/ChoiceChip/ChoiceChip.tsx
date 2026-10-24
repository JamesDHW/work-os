import type { ButtonHTMLAttributes, FC } from "react";

import { choiceChipRecipe } from "./ChoiceChip.css.ts";

export type ChoiceChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "className"> & {
  readonly isSelected: boolean;
};

/** A selectable option. Choosing one is not an action by itself; a separate button acts on the choice. */
export const ChoiceChip: FC<ChoiceChipProps> = ({ isSelected, ...buttonProps }) => (
  <button {...buttonProps} type="button" aria-pressed={isSelected} className={choiceChipRecipe({ isSelected })} />
);
