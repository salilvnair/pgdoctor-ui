import { useEffect, useMemo, useState } from "react";
import type { Target } from "../types/models";
import { AppHeader } from "../components/layout/AppHeader";
import { fetchMaintenance, listTargets, type MaintenanceRow } from "../api/pgdoctorApi";

function fmtDate(s: string | null) {
  if (!s) return "-";
  try {
    return new Date(s).toLocaleString();
  } catch {
    return s;
  }
}

export function MaintenancePage() {
  const [targets, setTargets] = useState<Target[]>([]);
  const [targetId, setTargetId] = useState("");
  const [rows, setRows] = useState<MaintenanceRow[]>([]);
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
        const data = await fetchMaintenance(targetId, 30);
        if (alive) setRows(data);
      } catch (e: any) {
        if (alive) {
          setRows([]);
          setError(e?.message || "Failed to load maintenance stats");
        }
      }
    }

    refresh().catch(console.error);
    const timer = setInterval(() => refresh().catch(console.error), 10000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [targetId]);

  const topDead = useMemo(() => rows.slice(0, 10), [rows]);

  return (
    <>
      <AppHeader
        targets={targets}
        targetId={targetId}
        onChange={setTargetId}
      />

      <div className="rounded-2xl bg-zinc-900/40 ring-1 ring-zinc-800 p-6">
        <div className="text-lg font-semibold mb-1">Maintenance</div>
        <div className="text-sm text-zinc-400">
          From <span className="text-zinc-200">pg_stat_user_tables</span>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-500/10 ring-1 ring-red-500/20 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        {!error && rows.length === 0 && (
          <div className="mt-6 text-sm text-zinc-400">No table stats found.</div>
        )}

        {!error && rows.length > 0 && (
          <>
            {/* Top dead tuples list */}
            <div className="mt-6">
              <div className="text-sm font-semibold mb-3">Top tables by dead tuples</div>
              <div className="space-y-2">
                {topDead.map((r, idx) => {
                  const max = topDead[0].deadTuples || 1;
                  const pct = Math.max(3, Math.min(100, (r.deadTuples / max) * 100));
                  return (
                    <div
                      key={`${r.schemaName}.${r.tableName}.${idx}`}
                      className="rounded-xl bg-zinc-950/60 ring-1 ring-zinc-800 p-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm text-zinc-100 truncate">
                          {r.schemaName}.{r.tableName}
                        </div>
                        <div className="text-xs text-zinc-400">
                          dead {r.deadTuples} • {r.deadPct.toFixed(1)}%
                        </div>
                      </div>
                      <div className="mt-2 h-2 rounded bg-zinc-900 ring-1 ring-zinc-800 overflow-hidden">
                        <div className="h-full bg-emerald-500/60" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Table */}
            <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-zinc-800">
              <table className="w-full text-sm">
                <thead className="bg-zinc-950/70 text-zinc-300">
                  <tr>
                    <th className="text-left px-4 py-3">Table</th>
                    <th className="text-right px-4 py-3">Live</th>
                    <th className="text-right px-4 py-3">Dead</th>
                    <th className="text-right px-4 py-3">Dead%</th>
                    <th className="text-left px-4 py-3">Last AutoVac</th>
                    <th className="text-left px-4 py-3">Last AutoAnalyze</th>
                  </tr>
                </thead>
                <tbody className="bg-zinc-900/30">
                  {rows.map((r, i) => (
                    <tr key={`${r.schemaName}.${r.tableName}.${i}`} className="border-t border-zinc-800">
                      <td className="px-4 py-3 text-zinc-100">
                        {r.schemaName}.{r.tableName}
                      </td>
                      <td className="px-4 py-3 text-right text-zinc-200">{r.liveTuples}</td>
                      <td className="px-4 py-3 text-right text-zinc-200">{r.deadTuples}</td>
                      <td className="px-4 py-3 text-right text-zinc-200">{r.deadPct.toFixed(1)}%</td>
                      <td className="px-4 py-3 text-zinc-200">{fmtDate(r.lastAutoVacuum)}</td>
                      <td className="px-4 py-3 text-zinc-200">{fmtDate(r.lastAutoAnalyze)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}
