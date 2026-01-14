import type { SessionRow } from "../../types/models";

export function LongRunningQueries({ sessions }: { sessions: SessionRow[] }) {
  const longRunning = sessions
    .filter(s => s.state === "active" && s.query_age_s > 5)
    .sort((a, b) => b.query_age_s - a.query_age_s);

  if (!longRunning.length) return null;

  function severity(age: number) {
    if (age > 60) return "text-red-400";
    if (age > 30) return "text-orange-400";
    return "text-yellow-400";
  }

  return (
    <div className="mb-6 rounded-2xl bg-zinc-900/60 ring-1 ring-zinc-800 p-4">
      <div className="text-sm font-semibold mb-3">
        Long Running Queries
      </div>

      <div className="space-y-2">
        {longRunning.map(s => (
          <div
            key={s.pid}
            className="rounded-xl bg-zinc-950 ring-1 ring-zinc-800 p-3 text-sm"
          >
            <div className="flex items-center justify-between mb-1">
              <div className="font-medium">
                PID {s.pid} · {s.application_name || "unknown"}
              </div>
              <div className={`text-xs ${severity(s.query_age_s)}`}>
                {s.query_age_s}s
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
