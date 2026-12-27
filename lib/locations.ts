import type { GarageId } from "./parseGarages";

/** Centers of the garage buildings mapped by name in OpenStreetMap (Dec 2026). */
const COORDINATES: Record<GarageId, string> = {
  PS1: "32.985985,-96.745457", // way 404997026
  PS3: "32.990232,-96.750344", // way 404975608
  PS4: "32.986125,-96.753004", // way 134921833
};

export function mapsUrl(id: GarageId): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(COORDINATES[id])}`;
}
