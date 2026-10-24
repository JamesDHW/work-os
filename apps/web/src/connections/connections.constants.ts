export const CONNECTION_KIND_HELP: Readonly<Record<string, string>> = {
  github:
    "A fine-grained personal access token from GitHub → Settings → Developer settings. Give it the repositories your projects use, with Contents and Pull requests (read and write) and Issues (read).",
};

export const DEFAULT_CONNECTION_HELP = "A token or key for this service. It is stored encrypted on the server and never enters a container.";

export const CONNECTION_LABEL_PLACEHOLDERS: Readonly<Record<string, string>> = { github: "Personal GitHub" };
