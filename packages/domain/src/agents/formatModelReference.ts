import type { ModelReference } from "./ModelReference.ts";
import { PROVIDER_SEPARATOR } from "./resolveModelReference.constants.ts";

/** `<provider>/<model>`, the form manifests, the catalogue and the composer use. */
export const formatModelReference = (model: ModelReference): string => `${model.provider}${PROVIDER_SEPARATOR}${model.modelId}`;
