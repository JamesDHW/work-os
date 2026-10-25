/** Dollars to the cent, or to a tenth of a cent below a cent; nothing when the provider has no prices. */
export const formatCost = (cost: number): string => {
  if (cost === 0) return "—";
  if (cost < 0.01) return `$${cost.toFixed(4)}`;

  return `$${cost.toFixed(2)}`;
};
