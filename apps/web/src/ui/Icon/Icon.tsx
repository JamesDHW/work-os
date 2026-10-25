import type { FC } from "react";

import { ICON_SIZE, ICON_SIZE_SMALL, ICONS } from "./Icon.constants.ts";

export type IconName = keyof typeof ICONS;

export type IconProps = {
  readonly name: IconName;
  readonly size?: "small" | "regular";
};

export const Icon: FC<IconProps> = ({ name, size }) => {
  const TablerIcon = ICONS[name];
  return <TablerIcon size={size === "small" ? ICON_SIZE_SMALL : ICON_SIZE} stroke={1.75} aria-hidden />;
};
