import { useEffect, useState } from "react";
import type { Target } from "../types/models";
import {
  listTargets,
  getTargetFilters,
  updateTargetFilters,
} from "../api/pgdoctorApi";
import { AppHeader } from "../components/layout/AppHeader";

type TargetFilter = {
  enabled: boolean;
  minTxnAgeSeconds: number;
  ignoreApplicationNames: string[];
  ignoreQueries: string[];
  ignoreWaitEventTypes: string[];
};

function textareaToList(v: string): string[] {
  return v
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function listToTextarea(v: string[]): string {
  return (v ?? []).join("\n");
}

export function SettingsPage() {
  const [targets, setTargets] = useState<Target[]>([]);
  const [targetId, setTargetId] = useState("");
  const [filters, setFilters] = useState<TargetFilter | null>(null);
  const [saving, setSaving] = useState(false);

  // ------------------------------------------------------------
  // Load targets
  // ------------------------------------------------------------
  useEffect(() => {
    listTargets().then((t) => {
      const newestFirst = [...t].reverse();
      setTargets(newestFirst);
      if (newestFirst.length) {
        setTargetId(newestFirst[0].id);
      }
    });
  }, []);

  // ------------------------------------------------------------
  // Load filters for selected target
  // ------------------------------------------------------------
  useEffect(() => {
    if (!targetId) return;

    getTargetFilters(targetId)
      .then(setFilters)
      .catch(() => setFilters(null));
  }, [targetId]);

  // ------------------------------------------------------------
  // Save
  // ------------------------------------------------------------
  async function save() {
    if (!filters) return;

    try {
      setSaving(true);
      await updateTargetFilters(targetId, filters);
      alert("Filters saved");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {/* HEADER — NO FILTER STATUS HERE */}
      <AppHeader
        targets={targets}
        targetId={targetId}
        onChange={setTargetId}
      />

      <div className="max-w-4xl space-y-8">
        <section className="rounded-2xl bg-zinc-900/50 ring-1 ring-zinc-800 p-6">
          <h2 className="text-lg font-semibold mb-1">Noise Filters</h2>
          <p className="text-sm text-zinc-400 mb-6">
            Control which low-signal PostgreSQL sessions are hidden for this
            target.
          </p>

          {!filters ? (
            <div className="text-sm text-zinc-400">
              No filters configured for this target.
            </div>
          ) : (
            <div className="space-y-6">
              {/* ENABLE */}
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={filters.enabled}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      enabled: e.target.checked,
                    })
                  }
                  className="h-4 w-4"
                />
                <span className="text-sm font-medium">
                  Enable noise filters
                </span>
              </label>

              {/* MIN TXN AGE */}
              <div>
                <label className="block text-sm mb-1">
                  Minimum transaction age (seconds)
                </label>
                <input
                  type="number"
                  min={0}
                  value={filters.minTxnAgeSeconds}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      minTxnAgeSeconds: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl bg-zinc-950 ring-1 ring-zinc-800 px-3 py-2 text-sm"
                />
                <div className="mt-1 text-xs text-zinc-400">
                  Transactions younger than this are hidden unless blocking.
                </div>
              </div>

              {/* IGNORE APPLICATIONS */}
              <div>
                <label className="block text-sm mb-1">
                  Ignore application names (one per line)
                </label>
                <textarea
                  rows={4}
                  value={listToTextarea(
                    filters.ignoreApplicationNames
                  )}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      ignoreApplicationNames: textareaToList(
                        e.target.value
                      ),
                    })
                  }
                  className="w-full rounded-xl bg-zinc-950 ring-1 ring-zinc-800 px-3 py-2 text-sm"
                />
                <div className="mt-1 text-xs text-zinc-400">
                  Example: DataGrip, psql, pgAdmin
                </div>
              </div>

              {/* IGNORE QUERIES */}
              <div>
                <label className="block text-sm mb-1">
                  Ignore exact queries (one per line)
                </label>
                <textarea
                  rows={4}
                  value={listToTextarea(filters.ignoreQueries)}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      ignoreQueries: textareaToList(e.target.value),
                    })
                  }
                  className="w-full rounded-xl bg-zinc-950 ring-1 ring-zinc-800 px-3 py-2 text-sm"
                />
                <div className="mt-1 text-xs text-zinc-400">
                  Example: SHOW TRANSACTION ISOLATION LEVEL
                </div>
              </div>

              {/* IGNORE WAIT TYPES */}
              <div>
                <label className="block text-sm mb-1">
                  Ignore wait event types (one per line)
                </label>
                <textarea
                  rows={4}
                  value={listToTextarea(
                    filters.ignoreWaitEventTypes
                  )}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      ignoreWaitEventTypes: textareaToList(
                        e.target.value
                      ),
                    })
                  }
                  className="w-full rounded-xl bg-zinc-950 ring-1 ring-zinc-800 px-3 py-2 text-sm"
                />
                <div className="mt-1 text-xs text-zinc-400">
                  Example: Client
                </div>
              </div>

              {/* SAVE */}
              <div className="pt-4">
                <button
                  onClick={save}
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-6 py-2 text-sm font-semibold text-white"
                >
                  {saving ? "Saving…" : "Save Filters"}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
