import type { FC } from "react";

import { Icon } from "../Icon/Icon.tsx";
import { spinner } from "./Spinner.css.ts";

export const Spinner: FC = () => (
  <span className={spinner} role="status" aria-label="Working">
    <Icon name="spinner" size="small" />
  </span>
);
