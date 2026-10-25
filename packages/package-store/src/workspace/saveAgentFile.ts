import type { AgentPreset } from "@work-os/domain/agents/AgentPreset";
import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { stringify } from "yaml";

import { AGENT_FILE, AGENTS_FOLDER } from "../files/files.constants.ts";
import { commitAll } from "../git/commitAll.ts";

type SaveAgentFileOptions = {
  readonly workspaceDirectory: (workspaceId: WorkspaceId) => string;
};

/** AGENT.md in the workspace package, which overrides a bundled preset of the same id (D16). */
export const serializeAgent = (agent: AgentPreset): string => {
  const frontmatter = {
    id: agent.id,
    name: agent.name,
    model: agent.model,
    ...(agent.tier === undefined ? {} : { tier: agent.tier }),
    thinking: agent.thinkingLevel,
    skills: agent.skills,
  };
  return `---\n${stringify(frontmatter).trim()}\n---\n${agent.instructions.trim()}\n`;
};

export const createSaveAgentFile = (options: SaveAgentFileOptions) => {
  return async (workspaceId: WorkspaceId, agent: AgentPreset): Promise<AgentPreset | WorkOsError> => {
    const directory = options.workspaceDirectory(workspaceId);
    const agentDirectory = join(directory, AGENTS_FOLDER, agent.id);
    const written = await tryCatchAsync(async () => {
      await mkdir(agentDirectory, { recursive: true });
      await writeFile(join(agentDirectory, AGENT_FILE), serializeAgent(agent));
    });
    if (written instanceof WorkOsError) return written;

    const committed = await commitAll(directory, `Update agent ${agent.id}`);
    return committed instanceof WorkOsError ? committed : agent;
  };
};
