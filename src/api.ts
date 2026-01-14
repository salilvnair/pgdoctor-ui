import axios from "axios";

export const API = "http://localhost:8080/api";

export type Target = { id: string; name: string; jdbcUrl: string; username: string };

export async function listTargets(): Promise<Target[]> {
  const { data } = await axios.get(`${API}/targets`);
  return data;
}

export async function createTarget(payload: { name: string; jdbcUrl: string; username: string; password: string }) {
  const { data } = await axios.post(`${API}/targets`, payload);
  return data;
}

export async function fetchSnapshot(targetId: string) {
  const { data } = await axios.get(`${API}/doctor/${targetId}/snapshot`);
  return data as { sessions: any[]; blockingEdges: any[] };
}
