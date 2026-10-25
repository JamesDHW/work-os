import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineConnectionKind } from "@work-os/sdk/defineConnectionKind";

import { GITHUB_API_URL, GITHUB_CONNECTION_KIND } from "./github.constants.ts";
import { githubHeaders } from "./githubHeaders.ts";
import { UserSchema } from "./githubSource.schema.ts";

export const githubConnectionKind = defineConnectionKind({
  kind: GITHUB_CONNECTION_KIND,
  label: "GitHub",
  help: "A fine-grained personal access token from GitHub → Settings → Developer settings. Give it the repositories your projects use, with Contents and Pull requests (read and write) and Issues (read).",
  fields: [{ name: "token", label: "Token", help: "", isSecret: true, isOptional: false, input: "text", placeholder: "github_pat_…" }],
  test: async ({ secret, http }) => {
    const response = await http.send({ method: "GET", url: `${GITHUB_API_URL}/user`, headers: githubHeaders(secret) });
    if (response instanceof CapabilityError) return response;

    const user = UserSchema.safeParse(response.body);
    if (!user.success) return new CapabilityError(`GitHub answered ${response.status}; check the token.`);
    return `Signed in as ${user.data.login}.`;
  },
});
