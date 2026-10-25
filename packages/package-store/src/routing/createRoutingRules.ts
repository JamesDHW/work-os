import type { RoutingRuleStore } from "@work-os/core/routing/RoutingRuleStore";
import { toProjectId } from "@work-os/domain/identifiers/Identifiers";
import type { RoutingRule } from "@work-os/domain/routing/RoutingRule";
import { parseWithSchema } from "@work-os/protocol/common/parseWithSchema";
import { RoutingRuleFrontmatterSchema } from "@work-os/protocol/package/routingRule.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { basename, join } from "path";

import { listFilePaths } from "../files/listFilePaths.ts";
import { parseFrontmatter } from "../files/parseFrontmatter.ts";
import { readTextFile } from "../files/readTextFile.ts";
import { ROUTING_FOLDER } from "./routing.constants.ts";

type RoutingRulesOptions = {
  readonly workspacesDirectory: string;
};

// D66: rules are memory notes, so they carry provenance and Git history like the rest of memory. A note that does not
// parse is skipped rather than failing every poll; `work-os doctor` is where malformed package files are reported.
export const createRoutingRules = (options: RoutingRulesOptions): RoutingRuleStore => ({
  listRoutingRules: async (workspaceId) => {
    const directory = join(options.workspacesDirectory, workspaceId);
    const paths = (await listFilePaths(directory, ROUTING_FOLDER)).filter((path) => path.endsWith(".md"));
    const rules = await Promise.all(paths.map((path) => readRoutingRule(directory, path)));
    return rules.flat();
  },
});

const readRoutingRule = async (directory: string, path: string): Promise<readonly RoutingRule[]> => {
  const text = await readTextFile(join(directory, path));
  if (text instanceof WorkOsError) return [];
  const document = parseFrontmatter(text, path);
  if (document instanceof WorkOsError) return [];
  const frontmatter = parseWithSchema(RoutingRuleFrontmatterSchema, document.attributes, path);
  if (frontmatter instanceof WorkOsError) return [];

  const { route } = frontmatter;
  const filter = { field: route.field, operator: route.operator, value: route.value };
  return [{ name: basename(path, ".md"), source: route.source, filter, projectId: toProjectId(route.project) }];
};
