/** The local calendar day around an instant, in the time zone this process runs in. */
export const localDayRange = (now: string): { readonly from: string; readonly to: string } => {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { from: start.toISOString(), to: end.toISOString() };
};
