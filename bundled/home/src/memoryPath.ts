import { MEMORY_FOLDER } from "./home.constants.ts";

export const memoryPath = (name: string): string => `${MEMORY_FOLDER}/${name}.md`;
