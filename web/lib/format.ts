// Money and dates as the screens show them: "$1,240.00", "−$248.50", "Nov 14, 2026".
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const money = (x: string | number | null | undefined) => {
  const n = Number(x ?? 0);
  return n <= -0.005 ? `−${usd.format(-n)}` : usd.format(Math.abs(n) < 0.005 ? 0 : n);
};

export const day = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

export const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

export const CONTACT = "kevchoi@ucdavis.edu";
export const FEEDBACK_HREF = `mailto:${CONTACT}?subject=Tallyable%20feedback`;
