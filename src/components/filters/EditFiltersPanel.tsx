import { useEffect, useState } from "react";
import {
  getTargetFilters,
  updateTargetFilters,
  type TargetFilter,
} from "../../api/pgdoctorApi";

export function EditFiltersPanel({
  targetId,
  onClose,
  onSaved,
}: {
  targetId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TargetFilter | null>(null);

  useEffect(() => {
    getTargetFilters(targetId)
      .then(setFilters)
      .finally(() => setLoading(false));
  }, [targetId]);

  if (loading || !filters) {
    return (
      <div className="p-6 text-sm text-zinc-400">Loading filters…</div>
    );
  }

  function update<K extends keyof TargetFilter>(
    key: K,
    value: TargetFilter[K]
  ) {
    setFilters((f) => ({ ...f!, [key]: value }));
  }

  function updateList(
    key: "ignoreApplicationNames" | "ignoreQueries" | "ignoreWaitEventTypes",
    value: string
  ) {
    update(
      key,
      value
        .split("\n")
        .map((v) => v.trim())
        .filter(Boolean)
    );
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Noise Filters</h2>
        <button onClick={onClose} className="text-zinc-400 hover:text-white">
          ❌
        </button>
      </div>

      {/* Enable toggle */}
      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={filters.enabled}
          onChange={(e) => update("enabled", e.target.checked)}
          className="accent-emerald-500"
        />
        Enable filtering
      </label>

      {/* Min txn age */}
      <div>
        <label className="text-sm text-zinc-400">
          Ignore transactions shorter than (seconds)
        </label>
        <input
          type="number"
          value={filters.minTxnAgeSeconds}
          onChange={(e) =>
            update("minTxnAgeSeconds", Number(e.target.value))
          }
          className="mt-1 w-full rounded-lg bg-zinc-900 ring-1 ring-zinc-800 px-3 py-2 text-sm"
        />
      </div>

      {/* Ignore lists */}
      <Textarea
        label="Ignore application names"
        value={filters.ignoreApplicationNames}
        onChange={(v) => updateList("ignoreApplicationNames", v)}
      />

      <Textarea
        label="Ignore queries (exact match)"
        value={filters.ignoreQueries}
        onChange={(v) => updateList("ignoreQueries", v)}
      />

      <Textarea
        label="Ignore wait event types"
        value={filters.ignoreWaitEventTypes}
        onChange={(v) => updateList("ignoreWaitEventTypes", v)}
      />

      <div className="flex justify-end gap-2 pt-4">
        <button
          onClick={onClose}
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm"
        >
          Cancel
        </button>
        <button
          onClick={async () => {
            await updateTargetFilters(targetId, filters);
            onSaved();
          }}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}

function Textarea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-sm text-zinc-400">{label}</label>
      <textarea
        rows={4}
        value={value.join("\n")}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg bg-zinc-900 ring-1 ring-zinc-800 px-3 py-2 text-sm"
      />
    </div>
  );
}
