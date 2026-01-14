export type Target = {
  id: string;
  name: string;
};

export type SessionRow = {
  pid: number;
  usename: string;
  application_name: string;
  state: string;
  wait_event_type: string;
  wait_event: string;
  query_age_s: number;
  txn_age_s: number;
  query: string;
};

export type BlockingEdge = {
  blocked_pid: number;
  blocker_pid: number;
  locktype?: string;
  relation?: string;
  mode?: string;
  wait_s: number;
};

export type Snapshot = {
  sessions: SessionRow[];
  blockingEdges: BlockingEdge[];
  filteredCount: number;
  filtersEnabled: boolean;
};
