import type { SessionRow } from "../../types/models";

type AppStats = {
  app: string;
  active: number;
  idle: number;
  idleTxn: number;
};

export function TopApplications({ sessions }: { sessions: SessionRow[] }) {
  const map = new Map<string, AppStats>();

  for (const s of sessions) {
    const app = s.application_name || "unknown";
    if (!map.has(app)) {
      map.set(app, { app, active: 0, idle: 0, idleTxn: 0 });
    }

    const entry = map.get(app)!;

    if (s.state === "active") entry.active++;
    else if (s.state === "idle in transaction") entry.idleTxn++;
    else entry.idle++;
  }

  const apps = Array.from(map.values()).sort(
    (a, b) =>
      b.active + b.idleTxn + b.idle -
      (a.active + a.idleTxn + a.idle)
  );

  if (!apps.length) return null;

  return (
    <div className="mb-6 rounded-2xl bg-zinc-900/60 ring-1 ring-zinc-800 p-4">
      <div className="text-sm font-semibold mb-3">
        Top Applications
      </div>

      <div className="space-y-2">
        {apps.map(a => (
          <div
            key={a.app}
            className="flex items-center justify-between rounded-xl bg-zinc-950 ring-1 ring-zinc-800 p-3 text-sm"
          >
            <div className="font-medium truncate">{a.app}</div>

            <div className="flex gap-4 text-xs">
              <span className="text-emerald-400">
                active {a.active}
              </span>
              <span className="text-yellow-400">
                idle {a.idle}
              </span>
              <span className="text-red-400">
                idle-txn {a.idleTxn}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
