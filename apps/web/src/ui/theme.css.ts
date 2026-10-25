import { vercelDark } from "@work-os/design-tokens/vercelDark";
import { vercelLight } from "@work-os/design-tokens/vercelLight";
import { createGlobalTheme, createGlobalThemeContract } from "@vanilla-extract/css";

export const vars = createGlobalThemeContract(vercelDark, (_value, path) => `work-os-${path.join("-")}`);

createGlobalTheme(":root", vars, vercelDark);
createGlobalTheme('[data-theme="dark"]', vars, vercelDark);
createGlobalTheme('[data-theme="light"]', vars, vercelLight);
