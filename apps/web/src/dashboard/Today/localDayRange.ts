/** The viewer's calendar day around an instant, as the agenda query wants it. */
export const localDayRange = (now: Date): { readonly from: string; readonly to: string } => ({
  from: new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString(),
  to: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString(),
});
