/** "2026-2027" for any date from August 2026 to July 2027 (same rule as treasurer/ledger_view.py). */
export function schoolYear(d = new Date()) {
  const start = d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1;
  return `${start}-${start + 1}`;
}

/** "2026–27" from "2026-2027". */
export const shortYear = (year: string) => year.replace(/-\d\d/, "–");
