/** Named host lists (D77), referenced as `group:<name>` wherever a host is allowed. */
export type HostGroups = Readonly<Record<string, readonly string[]>>;
