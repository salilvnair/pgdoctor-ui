import { useEffect, useMemo, useState } from "react";
import type { Target } from "../types/models";
import { AppHeader } from "../components/layout/AppHeader";
import { fetchWaitStats, listTargets, type WaitStat } from "../api/pgdoctorApi";

export function WaitsPage() {
  const [targets, setTargets] = useState<Target[]>([]);
  const [targetId, setTargetId] = useState("");
  const [rows, setRows] = useState<WaitStat[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reloadTargets(selectNewest: boolean) {
    const t = await listTargets();
    const newestFirst = [...t].reverse();
    setTargets(newestFirst);
    if (newestFirst.length === 0) return setTargetId("");
    if (selectNewest || !targetId) setTargetId(newestFirst[0].id);
  }

  useEffect(() => {
    reloadTargets(false).catch(console.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!targetId) return;
    let alive = true;

    async function refresh() {
      try {
        setError(null);
        const data = await fetchWaitStats(targetId);
        if (alive) setRows(data);
      } catch (e: any) {
        if (alive) {
          setRows([]);
          setError(e?.message || "Failed to load waits");
        }
      }
    }

    refresh().catch(console.error);
    const timer = setInterval(() => refresh().catch(console.error), 5000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [targetId]);

  const top = useMemo(() => rows.slice(0, 12), [rows]);

  return (
    <>
      <AppHeader
        targets={targets}
        targetId={targetId}
        onChange={setTargetId}
      />

      <div className="rounded-2xl bg-zinc-900/40 ring-1 ring-zinc-800 p-6">
        <div className="text-lg font-semibold mb-1">Wait Events</div>
        <div className="text-sm text-zinc-400">
          Aggregated from <span className="text-zinc-200">pg_stat_activity</span>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-500/10 ring-1 ring-red-500/20 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        {!error && rows.length === 0 && (
          <div className="mt-6 text-sm text-zinc-400">No waits detected.</div>
        )}

        {!error && rows.length > 0 && (
          <div className="mt-6 space-y-2">
            {top.map((r, idx) => {
              const max = top[0].sessions || 1;
              const pct = Math.max(3, Math.min(100, (r.sessions / max) * 100));
              return (
                <div
                  key={`${r.waitEventType}:${r.waitEvent}:${idx}`}
                  className="rounded-xl bg-zinc-950/60 ring-1 ring-zinc-800 p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm text-zinc-100">
                      <span className="text-zinc-400">{r.waitEventType}</span>
                      <span className="text-zinc-600"> / </span>
                      <span>{r.waitEvent}</span>
                    </div>
                    <div className="text-xs text-zinc-400">{r.sessions} sessions</div>
                  </div>

                  <div className="mt-2 h-2 rounded bg-zinc-900 ring-1 ring-zinc-800 overflow-hidden">
                    <div className="h-full bg-emerald-500/60" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
