import { connection } from "next/server";
import { parseGarages } from "@/lib/parseGarages";

const SOURCE_URL = "https://services.utdallas.edu/transit/garages/_code.php";
// UTD's page is slow: usually 5 to 30 seconds when measured in December 2026.
const TIMEOUT_MS = 45_000;

export const maxDuration = 60;

export async function GET() {
  // Never prerender: counts must come from a real request, not from the build.
  await connection();

  try {
    const res = await fetch(SOURCE_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`UTD responded with ${res.status}`);

    const garages = parseGarages(await res.text());

    return Response.json(
      { fetchedAt: new Date().toISOString(), garages },
      // Vercel's CDN shares one response for 60s, so visitors don't each hit
      // UTD. For 60s more it serves the old one while refreshing, which hides
      // UTD's slowness but caps how old the counts can get.
      {
        headers: {
          "Cache-Control":
            "public, max-age=0, s-maxage=60, stale-while-revalidate=60",
        },
      },
    );
  } catch (error) {
    console.error("Failed to load garage counts:", error);
    return Response.json(
      { error: "Could not load garage counts from UTD" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
