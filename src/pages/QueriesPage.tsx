import { useEffect, useMemo, useRef, useState } from "react";
import type { Target } from "../types/models";
import { AppHeader } from "../components/layout/AppHeader";
import {
  listTargets,
  fetchCapabilities,
  fetchQueryStats,
  type QueryStat,
} from "../api/pgdoctorApi";

function fmtMs(ms: number) {
  if (!Number.isFinite(ms)) return "-";
  if (ms < 1000) return `${ms.toFixed(0)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function QueriesPage() {
  const [targets, setTargets] = useState<Target[]>([]);
  const [targetId, setTargetId] = useState("");

  const [rows, setRows] = useState<QueryStat[]>([]);
  const [limit, setLimit] = useState(20);

  const [capChecked, setCapChecked] = useState(false);
  const [hasPgStat, setHasPgStat] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pollRef = useRef<number | null>(null);

  // ------------------------------------------------------------
  // Load targets
  // ------------------------------------------------------------
  async function reloadTargets(selectNewest: boolean) {
    const t = await listTargets();
    const newestFirst = [...t].reverse();
    setTargets(newestFirst);

    if (newestFirst.length === 0) {
      setTargetId("");
      return;
    }

    if (selectNewest || !targetId) {
      setTargetId(newestFirst[0].id);
    }
  }

  useEffect(() => {
    reloadTargets(false).catch(console.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ------------------------------------------------------------
  // Capability check (SINGLE SOURCE OF TRUTH)
  // ------------------------------------------------------------
  useEffect(() => {
    if (!targetId) return;

    // reset state
    setRows([]);
    setError(null);
    setCapChecked(false);
    setHasPgStat(false);

    // kill any existing polling
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }

    let alive = true;

    async function checkCaps() {
      try {
        const caps = await fetchCapabilities(targetId);
        if (!alive) return;

        const ok = caps.queryStats.available === true;

        setHasPgStat(ok);
        setCapChecked(true);

        if (!ok) {
          setError(
            "pg_stat_statements is not available for this target."
          );
        }
      } catch {
        if (!alive) return;
        setCapChecked(true);
        setHasPgStat(false);
        setError("Unable to determine database capabilities.");
      }
    }

    checkCaps().catch(console.error);

    return () => {
      alive = false;
    };
  }, [targetId]);

  // ------------------------------------------------------------
  // Query stats polling (ONLY if capability exists)
  // ------------------------------------------------------------
  useEffect(() => {
    if (!targetId || !capChecked || !hasPgStat) return;

    let alive = true;

    async function refresh() {
      try {
        const data = await fetchQueryStats(targetId, limit);
        if (!alive) return;
        setRows(data);
      } catch {
        if (!alive) return;

        // HARD STOP on runtime permission loss
        setRows([]);
        setHasPgStat(false);
        setError(
          "Query stats became unavailable (permission revoked or extension disabled)."
        );

        if (pollRef.current) {
          clearInterval(pollRef.current);
          pollRef.current = null;
        }
      }
    }

    refresh().catch(console.error);
    pollRef.current = window.setInterval(
      () => refresh().catch(console.error),
      7000
    );

    return () => {
      alive = false;
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [targetId, limit, capChecked, hasPgStat]);

  const topTotal = useMemo(() => rows.slice(0, 10), [rows]);

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------
  return (
    <>
      <AppHeader
        targets={targets}
        targetId={targetId}
        onChange={setTargetId}
      />

      <div className="rounded-2xl bg-zinc-900/40 ring-1 ring-zinc-800 p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-lg font-semibold">Query Stats</div>
            <div className="text-sm text-zinc-400">
              Powered by{" "}
              <span className="text-zinc-200">pg_stat_statements</span>
            </div>
          </div>

          <input
            type="number"
            min={5}
            max={100}
            value={limit}
            disabled={!hasPgStat}
            onChange={(e) =>
              setLimit(
                Math.max(5, Math.min(100, Number(e.target.value)))
              )
            }
            className="h-10 w-20 rounded-xl bg-zinc-950 ring-1 ring-zinc-800 px-3 text-sm text-zinc-100 disabled:opacity-40"
          />
        </div>

        {/* ---- Capability Error ---- */}
        {capChecked && !hasPgStat && (
          <div className="mt-4 rounded-xl bg-red-500/10 ring-1 ring-red-500/20 p-4 text-sm text-red-200">
            <div className="font-semibold mb-1">
              Query statistics unavailable
            </div>
            <div>{error}</div>

            <div className="mt-3 text-xs text-red-300/80">
              This database does not expose <code>pg_stat_statements</code>.
              Common reasons:
              <ul className="list-disc ml-5 mt-1 space-y-1">
                <li>Extension not enabled</li>
                <li>No <code>pg_read_all_stats</code> permission</li>
                <li>Managed Postgres restriction (Azure/RDS)</li>
              </ul>
            </div>
          </div>
        )}

        {/* ---- Empty ---- */}
        {hasPgStat && rows.length === 0 && (
          <div className="mt-6 text-sm text-zinc-400">
            No query stats found.
          </div>
        )}

        {/* ---- Data ---- */}
        {hasPgStat && rows.length > 0 && (
          <>
            <div className="mt-6">
              <div className="text-sm font-semibold mb-3">
                Top by total time
              </div>
              <div className="space-y-2">
                {topTotal.map((r) => {
                  const max = topTotal[0].totalTimeMs || 1;
                  const pct = Math.max(
                    3,
                    Math.min(
                      100,
                      (r.totalTimeMs / max) * 100
                    )
                  );
                  return (
                    <div
                      key={r.queryId}
                      className="rounded-xl bg-zinc-950/60 ring-1 ring-zinc-800 p-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm text-zinc-100 truncate">
                          {r.query}
                        </div>
                        <div className="text-xs text-zinc-400 shrink-0">
                          {fmtMs(r.totalTimeMs)} • {r.calls} calls
                        </div>
                      </div>
                      <div className="mt-2 h-2 rounded bg-zinc-900 ring-1 ring-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500/60"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
