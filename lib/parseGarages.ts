import * as cheerio from "cheerio";

export const GARAGE_IDS = ["PS1", "PS3", "PS4"] as const;

export type GarageId = (typeof GARAGE_IDS)[number];

export type Garage = {
  id: GarageId;
  /** Open spots. `null` means unknown; `0` means full. */
  gold: number | null;
  orange: number | null;
};

/**
 * Parses UTD's garage page into open-spot counts per permit.
 *
 * Each garage is a `<table id="ps1">` whose body rows are
 * [level, permit name, available spaces]. A permit can span several levels.
 *
 * Throws if no count at all can be read, since that means the page changed.
 */
export function parseGarages(html: string): Garage[] {
  const $ = cheerio.load(html);

  const garages = GARAGE_IDS.map((id): Garage => {
    const rows = $(`table#${id.toLowerCase()} > tbody > tr`)
      .toArray()
      .map((row) => {
        const cells = $(row).children("td");
        return {
          // The page has labels like "Orange  Permit" with a double space.
          permit: cells.eq(1).text().trim().replace(/\s+/g, " ").toLowerCase(),
          spaces: cells.eq(2).text().trim(),
        };
      });

    const sum = (permit: string) =>
      sumSpaces(rows.filter((r) => r.permit === permit).map((r) => r.spaces));

    return { id, gold: sum("gold permit"), orange: sum("orange permit") };
  });

  if (garages.every((g) => g.gold === null && g.orange === null)) {
    throw new Error("No garage counts found in the UTD page");
  }

  return garages;
}

/** One unreadable level makes the total unknown: a partial sum would be wrong. */
function sumSpaces(values: string[]): number | null {
  if (values.length === 0 || !values.every((v) => /^\d+$/.test(v))) return null;
  return values.reduce((total, v) => total + Number(v), 0);
}
