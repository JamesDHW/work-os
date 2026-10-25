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

/** Each of the workspace's connections, tested the way Settings → Connections tests them. */
export const checkConnections = async (session: ServerSession): Promise<readonly DoctorCheck[]> => {
  const connections = toResult(await session.client.GET("/api/w/{workspaceId}/connections", { params: { path: { workspaceId: session.workspaceId } } }));
  if (connections instanceof WorkOsError) return [{ name: "Connections", status: "fail", detail: connections.message }];
  if (connections.length === 0) return [{ name: "Connections", status: "ok", detail: "none yet (Settings > Connections)" }];
  return Promise.all(connections.map(async (connection) => testConnection(session, connection)));
};

/** Every file in the workspace's packages that does not parse; the app skips those, so they only show here and in Settings > Packages. */
export const checkPackages = async (session: ServerSession): Promise<readonly DoctorCheck[]> => {
  const packages = toResult(await session.client.GET("/api/w/{workspaceId}/packages", { params: { path: { workspaceId: session.workspaceId } } }));
  if (packages instanceof WorkOsError) return [{ name: "Packages", status: "fail", detail: packages.message }];

  const broken = packages.filter((summary) => summary.problems.length > 0);
  if (broken.length === 0) return [{ name: "Packages", status: "ok", detail: `${String(packages.length)} loaded; every file parses` }];
  return broken.map((summary) => ({ name: `Package ${summary.name}`, status: "warn", detail: summary.problems.join("\n    ") }));
};
