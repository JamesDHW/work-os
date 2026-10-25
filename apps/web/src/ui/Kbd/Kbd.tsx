import type { FC, ReactNode } from "react";

import { kbd } from "./Kbd.css.ts";

export type KbdProps = {
  readonly children: ReactNode;
};

export const Kbd: FC<KbdProps> = ({ children }) => <kbd className={kbd}>{children}</kbd>;
