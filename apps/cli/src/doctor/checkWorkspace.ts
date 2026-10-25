import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ServerSession } from "../server/openServerSession.ts";
import { toResult } from "../work/toResult.ts";
import type { DoctorCheck } from "./DoctorCheck.ts";

type Connection = { readonly id: string; readonly kind: string; readonly label: string };

const testConnection = async (session: ServerSession, connection: Connection): Promise<DoctorCheck> => {
  const name = `Connection ${connection.label} (${connection.kind})`;
  const params = { path: { workspaceId: session.workspaceId, connectionId: connection.id } };
  const tested = toResult(await session.client.POST("/api/w/{workspaceId}/connections/{connectionId}/test", { params }));
  if (tested instanceof WorkOsError) return { name, status: "fail", detail: tested.message };
  return { name, status: tested.isWorking ? "ok" : "fail", detail: tested.message };
};

/** Each of the workspace's connections, tested the way Settings → Connectors tests them. */
export const checkConnections = async (session: ServerSession): Promise<readonly DoctorCheck[]> => {
  const connections = toResult(await session.client.GET("/api/w/{workspaceId}/connections", { params: { path: { workspaceId: session.workspaceId } } }));
  if (connections instanceof WorkOsError) return [{ name: "Connections", status: "fail", detail: connections.message }];
  if (connections.length === 0) return [{ name: "Connections", status: "ok", detail: "none yet (Settings > Connectors)" }];
  return Promise.all(connections.map(async (connection) => testConnection(session, connection)));
};

type PackageSummary = {
  readonly name: string;
  readonly origin: "bundled" | "installed" | "workspace";
  readonly version: string;
  readonly entryCounts: { readonly standards: number; readonly agents: number; readonly skills: number; readonly environments: number };
  readonly problems: readonly string[];
};

/**
 * The three kinds of extension (D71): built-ins, plugins and the workspace's own content, with counts; then every file
 * that does not parse (the app skips those, so they only show here and in Settings > Packages).
 */
export const checkPackages = async (session: ServerSession): Promise<readonly DoctorCheck[]> => {
  const packages = toResult(await session.client.GET("/api/w/{workspaceId}/packages", { params: { path: { workspaceId: session.workspaceId } } }));
  if (packages instanceof WorkOsError) return [{ name: "Packages", status: "fail", detail: packages.message }];

  const broken = packages.filter((summary) => summary.problems.length > 0);
  const problems = broken.map((summary): DoctorCheck => ({ name: `Package ${summary.name}`, status: "warn", detail: summary.problems.join("\n    ") }));
  const parsing: DoctorCheck = { name: "Package files", status: "ok", detail: "every file parses" };
  return [...describeKinds(packages), ...(broken.length === 0 ? [parsing] : problems)];
};

const describeKinds = (packages: readonly PackageSummary[]): readonly DoctorCheck[] => {
  const builtIns = packages.filter((summary) => summary.origin === "bundled");
  const plugins = packages.filter((summary) => summary.origin === "installed");
  const content = packages.filter((summary) => summary.origin === "workspace");
  return [
    { name: "Built in", status: "ok", detail: builtIns.map((summary) => `${summary.name} ${summary.version}`).join(", ") },
    { name: "Plugins", status: "ok", detail: plugins.length === 0 ? "none" : plugins.map((summary) => `${summary.name} ${summary.version}`).join(", ") },
    { name: "Content", status: "ok", detail: content.map((summary) => describeCounts(summary.entryCounts)).join("; ") },
  ];
};

const describeCounts = (counts: PackageSummary["entryCounts"]): string =>
  `${String(counts.standards)} standards, ${String(counts.agents)} agents, ${String(counts.skills)} skills, ${String(counts.environments)} environments of its own`;
