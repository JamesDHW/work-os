export const SIGNAL_FILTER_FIELDS = ["repository", "channel", "from", "subject", "labels", "isDirect", "mentionsMe"] as const;

export const SIGNAL_FILTER_OPERATORS = ["equals", "contains", "matches"] as const;

/** Fields whose payload value is true or false; their filters compare with "true" or "false". */
export const BOOLEAN_SIGNAL_FIELDS: readonly string[] = ["isDirect", "mentionsMe"];

export const MAXIMUM_SIGNAL_FILTERS = 10;

export const MAXIMUM_FILTER_VALUE_LENGTH = 200;
