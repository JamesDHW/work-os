import type { CapabilityRegistry } from "@work-os/core/capabilities/CapabilityRegistry";
import type { SaveStandard } from "@work-os/core/catalogue/saveStandard";
import type { WorkspacePackages } from "@work-os/core/catalogue/WorkspacePackages";
import type { ListEnvironmentRequests } from "@work-os/core/egress/listEnvironmentRequests";

export type CatalogueServices = {
  readonly workspacePackages: Pick<
    WorkspacePackages,
    "listStandards" | "readStandard" | "listAgents" | "listEnvironments" | "readStandardSettings" | "listSkills" | "saveAgent" | "saveEnvironment" | "listPackages" | "addPackage" | "updatePackage" | "removePackage" | "readHostGroups"
  >;
  readonly capabilityRegistry: Pick<CapabilityRegistry, "listCapabilities">;
  readonly saveStandard: SaveStandard;
  readonly listEnvironmentRequests: ListEnvironmentRequests;
};
