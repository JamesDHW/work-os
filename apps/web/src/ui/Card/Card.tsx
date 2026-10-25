import type { FC, ReactNode } from "react";

import { cardRecipe } from "./Card.css.ts";

export type CardProps = {
  readonly children: ReactNode;
  /** "none" for a card that holds a table or a list running to its edges. */
  readonly padding?: "regular" | "none";
};

export const Card: FC<CardProps> = ({ children, padding }) => <section className={cardRecipe({ padding })}>{children}</section>;
