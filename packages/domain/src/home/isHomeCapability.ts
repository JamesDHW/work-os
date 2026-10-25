import type { CapabilityId } from "../identifiers/Identifiers.ts";
import { HOME_CAPABILITY_PREFIX } from "./home.constants.ts";

export const isHomeCapability = (capabilityId: CapabilityId): boolean => capabilityId.startsWith(HOME_CAPABILITY_PREFIX);
