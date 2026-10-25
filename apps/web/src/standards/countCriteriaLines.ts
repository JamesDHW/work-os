/** Lines that say something: the measure the size budget (D58) holds criteria to. */
export const countCriteriaLines = (criteria: string): number => criteria.split("\n").filter((line) => line.trim().length > 0).length;
