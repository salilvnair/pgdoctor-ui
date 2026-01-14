import axios from "axios";
import type { Snapshot, Target } from "../types/models";

const API_BASE = "http://localhost:8080/api";

export async function listTargets(): Promise<Target[]> {
  const { data } = await axios.get(`${API_BASE}/targets`);
  return data;
}

export async function fetchSnapshot(targetId: string): Promise<Snapshot> {
  const { data } = await axios.get(
    `${API_BASE}/doctor/${targetId}/snapshot`
  );
  return data;
}


export async function createTarget(payload: {
  name: string;
  jdbcUrl: string;
  username: string;
  password: string;
}): Promise<void> {
  await axios.post(`${API_BASE}/targets`, payload);
}

export async function toggleFilters(
  targetId: string,
  enabled: boolean
): Promise<void> {
  await axios.post(
    `${API_BASE}/targets/${targetId}/filters/toggle`,
    { enabled }
  );
}

export async function enableDefaultFilters(targetId: string): Promise<void> {
  await axios.post(
    `${API_BASE}/targets/${targetId}/filters/enable-defaults`
  );
}

export type TargetFilter = {
  enabled: boolean;
  minTxnAgeSeconds: number;
  ignoreApplicationNames: string[];
  ignoreQueries: string[];
  ignoreWaitEventTypes: string[];
};

export async function getTargetFilters(
  targetId: string
): Promise<TargetFilter> {
  const { data } = await axios.get(
    `${API_BASE}/targets/${targetId}/filters`
  );
  return data;
}

export async function updateTargetFilters(
  targetId: string,
  filters: TargetFilter
): Promise<void> {
  await axios.put(
    `${API_BASE}/targets/${targetId}/filters`,
    filters
  );
}

export async function cancelSession(
  targetId: string,
  pid: number
): Promise<boolean> {
  const { data } = await axios.post(
    `${API_BASE}/doctor/targets/${targetId}/sessions/${pid}/cancel`
  );
  return data.success === true;
}

export async function terminateSession(
  targetId: string,
  pid: number
): Promise<boolean> {
  const { data } = await axios.post(
    `${API_BASE}/doctor/targets/${targetId}/sessions/${pid}/terminate`
  );
  return data.success === true;
}



// ---- Stats APIs ----

export type WaitStat = {
  waitEventType: string;
  waitEvent: string;
  sessions: number;
};

export async function fetchWaitStats(targetId: string): Promise<WaitStat[]> {
  const { data } = await axios.get(`${API_BASE}/stats/${targetId}/waits`);
  return data;
}

export type QueryStat = {
  queryId: string;
  calls: number;
  totalTimeMs: number;
  meanTimeMs: number;
  rows: number;
  query: string;
};

export async function fetchQueryStats(targetId: string, limit = 20): Promise<QueryStat[]> {
  const { data } = await axios.get(`${API_BASE}/stats/${targetId}/queries?limit=${limit}`);
  return data.rows ?? [];
}

export type MaintenanceRow = {
  schemaName: string;
  tableName: string;
  liveTuples: number;
  deadTuples: number;
  deadPct: number;
  lastVacuum: string | null;
  lastAutoVacuum: string | null;
  lastAnalyze: string | null;
  lastAutoAnalyze: string | null;
  vacuumCount: number;
  autoVacuumCount: number;
  analyzeCount: number;
  autoAnalyzeCount: number;
};

export async function fetchMaintenance(targetId: string, limit = 30): Promise<MaintenanceRow[]> {
  const { data } = await axios.get(`${API_BASE}/stats/${targetId}/maintenance?limit=${limit}`);
  return data.rows ?? [];
}

export async function fetchCapabilities(targetId: string): Promise<{
  queryStats: { available: boolean; reason?: string };
}> {
  const { data } = await axios.get(
    `${API_BASE}/doctor/${targetId}/capabilities`
  );
  return data;
}