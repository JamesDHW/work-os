/** A remembered on/off preference for this browser. */
export const readStoredFlag = (key: string): boolean => localStorage.getItem(key) === "true";

export const storeFlag = (key: string, isOn: boolean): void => {
  localStorage.setItem(key, String(isOn));
};
