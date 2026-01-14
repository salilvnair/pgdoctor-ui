import { useEffect, useState } from "react";
import { listTargets, fetchSnapshot, enableDefaultFilters } from "../api/pgdoctorApi";
import type { Snapshot, Target } from "../types/models";
import { AppHeader } from "../components/layout/AppHeader";
import { MetricsRow } from "../components/cards/MetricsRow";
import { SessionsTable } from "../components/table/SessionsTable";
import { AddTarget } from "../components/targets/AddTarget";
import { RunningQueries } from "../components/insights/RunningQueries";
import { TopApplications } from "../components/insights/TopApplications";
import { IdleInTransaction } from "../components/insights/IdleInTransaction";
import { LongRunningQueries } from "../components/insights/LongRunningQueries";
import { FilterInitPrompt } from "../components/filters/FilterInitPrompt";
import { EditFiltersPanel } from "../components/filters/EditFiltersPanel";
import { BlockingGraph } from "../components/graph/BlockingGraph";


export function DashboardPage() {
  const [targets, setTargets] = useState<Target[]>([]);
  const [targetId, setTargetId] = useState("");
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [showAddTarget, setShowAddTarget] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showFilterInfo, setShowFilterInfo] = useState(false);

  // ---- load targets once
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

  // ---- snapshot polling
  useEffect(() => {
    if (!targetId) return;

    let alive = true;

    async function refresh() {
      const s = await fetchSnapshot(targetId);
      if (alive) setSnapshot(s);
    }

    refresh().catch(console.error);
    const timer = setInterval(() => refresh().catch(console.error), 5000);

    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [targetId]);

  // ---- ESC key closes modal
  useEffect(() => {
    if (!showAddTarget) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setShowAddTarget(false);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showAddTarget]);

  // ============================================================
  // CASE 1: NO TARGETS → FULL PAGE ADD TARGET (NO MODAL)
  // ============================================================
  if (targets.length === 0) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-full max-w-4xl">
          <AddTarget
            mode="page"
            onCreated={async () => {
              await reloadTargets(true);
              setShowAddTarget(false);
            }}
          />
        </div>
      </div>
    );
  }

  // ============================================================
  // CASE 2: TARGETS EXIST → NORMAL DASHBOARD
  // ============================================================
  return (
    <>
      <AppHeader
        targets={targets}
        targetId={targetId}
        onChange={(id) => {
          setTargetId(id);
          setShowFilterInfo(false);
        }}
        onAddClick={() => setShowAddTarget(true)}
        onEditFilters={() => setShowFilters(true)}
        filtersEnabled={snapshot?.filtersEnabled}
        filteredCount={snapshot?.filteredCount ?? 0}
      />

      {/* ===== Filter badge under header (mobile + explicit) ===== */}
      {snapshot?.filtersEnabled && (snapshot.filteredCount ?? 0) > 0 && (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowFilterInfo((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-800/60 ring-1 ring-zinc-700 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
            title="Click to see what got filtered"
          >
            🧹 filtered {snapshot.filteredCount} noisy sessions
            <span className="opacity-70">{showFilterInfo ? "▲" : "▼"}</span>
          </button>

          {showFilterInfo && (
            <div className="mt-2 rounded-2xl bg-zinc-900/60 ring-1 ring-zinc-800 p-4 text-xs text-zinc-300 max-w-3xl">
              <div className="font-semibold text-zinc-200 mb-1">
                What “noisy” means
              </div>
              <div className="text-zinc-400">
                Filters hide low-signal client sessions such as DataGrip/psql keep-alives,
                Client waits, and very short idle/transaction noise. This keeps the dashboard
                focused on blockers, active queries, and real contention.
              </div>

              <div className="mt-3 text-zinc-400">
                Note: active sessions and Lock waits are never hidden.
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== MODAL (ONLY WHEN + CLICKED) ===== */}
      {showAddTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAddTarget(false)} // outside click
        >
          <div
            className="w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()} // prevent close on inner click
          >
            <AddTarget
              mode="modal"
              onCancel={() => setShowAddTarget(false)}
              onCreated={async () => {
                await reloadTargets(true);
                setShowAddTarget(false);
              }}
            />
          </div>
        </div>
      )}

        {showFilters && (
            <div className="fixed inset-0 z-50 bg-black/60 flex justify-end">
                <div className="w-[420px] bg-zinc-950 ring-l ring-zinc-800">
                <EditFiltersPanel
                    targetId={targetId}
                    onClose={() => setShowFilters(false)}
                    onSaved={async () => {
                        setShowFilters(false);
                        setSnapshot(await fetchSnapshot(targetId));
                    }}
                />
                </div>
            </div>
        )}


      {snapshot && (
        <>
            {snapshot && !snapshot.filtersEnabled && (
                <FilterInitPrompt
                    onEnable={async () => {
                        await enableDefaultFilters(targetId);
                        const s = await fetchSnapshot(targetId);
                        setSnapshot(s);
                    }}
                    onSkip={() => {
                        // just hide prompt (local UI state)
                    }}
                />

            )}

          <MetricsRow sessions={snapshot.sessions} />

          <BlockingGraph 
            targetId={targetId}
            sessions={snapshot.sessions} 
            edges={snapshot.blockingEdges} />

          <RunningQueries sessions={snapshot.sessions} />
          <IdleInTransaction sessions={snapshot.sessions} />
          <LongRunningQueries sessions={snapshot.sessions} />
          <TopApplications sessions={snapshot.sessions} />

          <div className="mt-6">
            <SessionsTable sessions={snapshot.sessions} />
          </div>
        </>
      )}
    </>
  );
}
