"use client";

import { useEffect, useState } from "react";
import { GarageCard } from "@/components/GarageCard";
import type { Garage, GarageId } from "@/lib/parseGarages";

// Not imported from parseGarages, which would ship Cheerio to the browser.
const IDS: GarageId[] = ["PS1", "PS3", "PS4"];

type Snapshot = { fetchedAt: string; garages: Garage[] };

const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago",
  dateStyle: "medium",
  timeStyle: "short",
});

async function fetchSnapshot(): Promise<Snapshot> {
  const res = await fetch("/api/garages");
  if (!res.ok) throw new Error(`/api/garages responded with ${res.status}`);
  return res.json();
}

export function GarageDashboard() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  function load() {
    return fetchSnapshot()
      .then(
        (next) => {
          setSnapshot(next);
          setFailed(false);
        },
        () => setFailed(true),
      )
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  function refresh() {
    setLoading(true);
    load();
  }

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-4">
        <p role="status" className="text-sm text-gray-600 dark:text-gray-400">
          {snapshot ? (
            <>
              Last updated{" "}
              <time dateTime={snapshot.fetchedAt}>
                {timeFormat.format(new Date(snapshot.fetchedAt))}
              </time>{" "}
              (Dallas time)
            </>
          ) : loading ? (
            "Getting live counts. UTD’s site can be slow, so this may take up to a minute."
          ) : (
            "No counts available"
          )}
        </p>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="min-h-11 shrink-0 rounded-lg bg-gray-900 px-4 font-medium text-white hover:bg-gray-700 disabled:opacity-60 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300"
        >
          {loading ? "Loading…" : failed ? "Try again" : "Refresh"}
        </button>
      </div>

      {failed && !loading && (
        <p
          role="alert"
          className="mb-5 rounded-lg bg-red-100 p-4 text-red-900 dark:bg-red-950 dark:text-red-200"
        >
          {snapshot
            ? "Couldn’t refresh. These are the last counts we received."
            : "Couldn’t get garage counts from UTD. Please try again."}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {IDS.map((id) => (
          <GarageCard
            key={id}
            id={id}
            garage={snapshot?.garages.find((g) => g.id === id)}
            loading={loading}
          />
        ))}
      </div>
    </>
  );
}
