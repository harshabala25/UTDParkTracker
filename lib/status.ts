export type Status = "Open" | "Filling" | "Full" | "Unknown";

/** `null` is an unreadable count, which is not the same as a full garage. */
export function getStatus(spots: number | null): Status {
  if (spots === null) return "Unknown";
  if (spots === 0) return "Full";
  return spots <= 20 ? "Filling" : "Open";
}
