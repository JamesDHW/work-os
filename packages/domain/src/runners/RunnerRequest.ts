import type { SecretProtection } from "../egress/SecretProtection.ts";
import type { RunId, WorkspaceId } from "../identifiers/Identifiers.ts";
import type { JsonObject } from "../json/Json.ts";

export type HostCredential = {
  readonly username: string;
  readonly secret: string;
};

export type RunnerRequest =
  | {
      readonly kind: "prepareEnvironment";
      readonly runId: RunId;
      /** Labels the container (D79); absent from servers before phase 3. */
      readonly workspaceId?: WorkspaceId | undefined;
      readonly projectPath: string;
      readonly devcontainer: JsonObject;
      readonly egress: readonly string[];
      /** Absent from servers older than phase 2 §4: then nothing is masked. */
      readonly secretProtection?: SecretProtection | undefined;
    }
  | { readonly kind: "stopEnvironment"; readonly runId: RunId }
  /** D79: remove every run container on the machine whose run is not one of these. */
  | { readonly kind: "sweepEnvironments"; readonly activeRunIds: readonly RunId[] }
  | {
      readonly kind: "exec";
      readonly runId: RunId;
      readonly command: string;
      readonly stdin?: string | undefined;
      readonly cwd?: string | undefined;
      readonly timeoutSeconds: number;
      readonly streamsOutput?: true | undefined;
    }
  | { readonly kind: "collectChanges"; readonly runId: RunId }
  | {
      readonly kind: "hostCommand";
      readonly projectPath: string;
      readonly program: "git";
      readonly arguments: readonly string[];
      readonly credential?: HostCredential | undefined;
    }
  | { readonly kind: "listFolders"; readonly path?: string | undefined };

export type RunnerRequestKind = RunnerRequest["kind"];
