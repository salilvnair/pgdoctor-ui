import { MetricCard } from "./MetricCard";
import type { SessionRow } from "../../types/models";

export function MetricsRow({ sessions }: { sessions: SessionRow[] }) {
  const active = sessions.filter(s => s.state === "active").length;
  const blocked = sessions.filter(s => s.wait_event_type === "Lock").length;
  const longTx = sessions.filter(s => s.txn_age_s > 60).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <MetricCard label="Active Sessions" value={active} />
      <MetricCard label="Blocked Sessions" value={blocked} />
      <MetricCard label="Long Transactions (>60s)" value={longTx} />
    </div>
  );
}
