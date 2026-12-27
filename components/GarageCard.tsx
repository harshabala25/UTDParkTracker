import { mapsUrl } from "@/lib/locations";
import type { Garage, GarageId } from "@/lib/parseGarages";
import { getStatus, type Status } from "@/lib/status";

const BADGE_STYLES: Record<Status, string> = {
  Open: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  Filling: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
  Full: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  Unknown: "bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
};

type Props = {
  id: GarageId;
  /** Undefined when no counts have loaded. */
  garage?: Garage;
  loading: boolean;
};

export function GarageCard({ id, garage, loading }: Props) {
  const showPlaceholder = loading && !garage;

  return (
    <section
      aria-labelledby={`${id}-name`}
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
    >
      <h2 id={`${id}-name`} className="text-xl font-semibold">
        {id}
      </h2>
      <dl className="mt-3 divide-y divide-gray-200 dark:divide-gray-800">
        <PermitRow
          name="Gold"
          spots={garage?.gold ?? null}
          loading={showPlaceholder}
        />
        <PermitRow
          name="Orange"
          spots={garage?.orange ?? null}
          loading={showPlaceholder}
        />
      </dl>
      <a
        href={mapsUrl(id)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${id} in Maps`}
        className="mt-4 flex min-h-11 items-center justify-center rounded-lg border border-gray-300 font-medium hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
      >
        Open in Maps
      </a>
    </section>
  );
}

function PermitRow({
  name,
  spots,
  loading,
}: {
  name: string;
  spots: number | null;
  loading: boolean;
}) {
  const status = getStatus(spots);

  return (
    <div className="flex min-h-16 items-center justify-between gap-3 py-2">
      <dt className="font-medium">{name}</dt>
      <dd className="flex items-center gap-3">
        {loading ? (
          <span className="h-8 w-28 rounded bg-gray-200 motion-safe:animate-pulse dark:bg-gray-800">
            <span className="sr-only">Loading</span>
          </span>
        ) : (
          <>
            <span className="text-3xl font-bold tabular-nums">
              {spots ?? <span aria-hidden="true">–</span>}
            </span>
            <span
              className={`rounded-full px-2.5 py-1 text-sm font-medium ${BADGE_STYLES[status]}`}
            >
              {status}
            </span>
          </>
        )}
      </dd>
    </div>
  );
}
