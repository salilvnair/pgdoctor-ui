import type { SessionRow } from "../../types/models";

export function IdleInTransaction({ sessions }: { sessions: SessionRow[] }) {
  const idleTxn = sessions
    .filter(s => s.state === "idle in transaction")
    .sort((a, b) => b.txn_age_s - a.txn_age_s);

  if (!idleTxn.length) return null;

  return (
    <div className="mb-6 rounded-2xl bg-red-500/5 ring-1 ring-red-500/30 p-4">
      <div className="text-sm font-semibold text-red-300 mb-3">
        Idle in Transaction
      </div>

      <div className="space-y-2">
        {idleTxn.map(s => (
          <div
            key={s.pid}
            className="rounded-xl bg-zinc-950 ring-1 ring-zinc-800 p-3 text-sm"
          >
            <div className="flex items-center justify-between mb-1">
              <div className="font-medium">
                PID {s.pid} · {s.application_name || "unknown"}
              </div>
              <div className="text-xs text-red-400">
                {s.txn_age_s}s
              </div>
            </div>

            <div className="truncate text-zinc-200">
              {s.query}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
