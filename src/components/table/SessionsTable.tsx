import type { SessionRow } from "../../types/models";

export function SessionsTable({ sessions }: { sessions: SessionRow[] }) {
  return (
    <div className="overflow-auto rounded-2xl ring-1 ring-zinc-800">
      <table className="min-w-full text-sm">
        <thead className="bg-zinc-950 text-zinc-400">
          <tr>
            <th className="p-3">PID</th>
            <th className="p-3">User</th>
            <th className="p-3">App</th>
            <th className="p-3">State</th>
            <th className="p-3">Wait</th>
            <th className="p-3">Query</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map(s => (
            <tr key={s.pid} className="border-t border-zinc-900">
              <td className="p-3">{s.pid}</td>
              <td className="p-3">{s.usename}</td>
              <td className="p-3">{s.application_name}</td>
              <td className="p-3">{s.state}</td>
              <td className="p-3">
                {s.wait_event_type
                  ? `${s.wait_event_type}/${s.wait_event}`
                  : "-"}
              </td>
              <td className="p-3 truncate max-w-[600px]">{s.query}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
