import { PROJECT_FILE } from "./projectFiles.constants.ts";

export const projectFilePath = (projectId: string): string => `projects/${projectId}/${PROJECT_FILE}`;
