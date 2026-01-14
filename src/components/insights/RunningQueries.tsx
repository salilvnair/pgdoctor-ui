import type { SessionRow } from "../../types/models";

export function RunningQueries({ sessions }: { sessions: SessionRow[] }) {
  const running = sessions
    .filter(s => s.state === "active")
    .sort((a, b) => b.query_age_s - a.query_age_s);

  if (!running.length) return null;

  return (
    <div className="mb-6 rounded-2xl bg-zinc-900/60 ring-1 ring-zinc-800 p-4">
      <div className="text-sm font-semibold mb-3">
        Running Queries
      </div>

      <div className="space-y-2">
        {running.map(s => (
          <div
            key={s.pid}
            className="rounded-xl bg-zinc-950 ring-1 ring-zinc-800 p-3 text-sm"
          >
            <div className="flex items-center justify-between mb-1">
              <div className="font-medium">
                PID {s.pid} · {s.application_name || "unknown"}
              </div>
              <div className="text-xs text-zinc-400">
                {s.query_age_s}s
              </div>
            </div>

            <div className="text-xs text-zinc-400 mb-1">
              {s.wait_event_type
                ? `${s.wait_event_type}/${s.wait_event}`
                : "running"}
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
