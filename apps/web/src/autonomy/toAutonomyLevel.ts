import type { Standard } from "#web/api/apiTypes.ts";
import { AUTONOMY_SEGMENTS } from "./autonomy.constants.ts";

export type AutonomyLevel = Standard["autonomy"];

export const toAutonomyLevel = (value: string): AutonomyLevel | undefined => AUTONOMY_SEGMENTS.find((segment) => segment.value === value)?.value;
