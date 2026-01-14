import { useEffect, useState } from "react";
import { fetchSnapshot, listTargets } from "../api/pgdoctorApi";
import type { Snapshot, Target } from "../types/models";
import { AppHeader } from "../components/layout/AppHeader";
import { BlockingGraph } from "../components/graph/BlockingGraph";

export function LocksPage() {
  const [targets, setTargets] = useState<Target[]>([]);
  const [targetId, setTargetId] = useState("");
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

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

  return (
    <>
      <AppHeader
        targets={targets}
        targetId={targetId}
        onChange={setTargetId}
        filtersEnabled={(snapshot as any)?.filtersEnabled}
        filteredCount={(snapshot as any)?.filteredCount}
      />

      <div className="rounded-2xl bg-zinc-900/40 ring-1 ring-zinc-800 p-4">
        <div className="text-sm font-semibold mb-3">Locks & Blocking</div>
        {snapshot ? (
          <BlockingGraph 
            targetId={targetId}
            sessions={snapshot.sessions} 
            edges={snapshot.blockingEdges} />
        ) : (
          <div className="text-sm text-zinc-400">Loading…</div>
        )}
      </div>
    </>
  );
}
