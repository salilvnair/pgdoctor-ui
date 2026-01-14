import { useMemo, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MarkerType,
} from "reactflow";
import type { Node, Edge } from "reactflow";
import dagre from "dagre";
import "reactflow/dist/style.css";
import { useAppToast } from "../../hooks/ToastContext";
import type { BlockingEdge, SessionRow } from "../../types/models";
import { terminateSession, cancelSession } from "../../api/pgdoctorApi";
import { ConfirmDialog } from "../ui/ConfirmDialog";

type Props = {
  targetId: string;
  sessions: SessionRow[];
  edges: BlockingEdge[];
};

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

function layoutGraph(nodes: Node[], edges: Edge[]) {
  dagreGraph.setGraph({
    rankdir: "LR",
    nodesep: 40,
    ranksep: 80,
  });

  nodes.forEach((n) =>
    dagreGraph.setNode(n.id, {
      width: n.width ?? 160,
      height: n.height ?? 80,
    })
  );

  edges.forEach((e) =>
    dagreGraph.setEdge(e.source, e.target)
  );

  dagre.layout(dagreGraph);

  return nodes.map((n) => {
    const pos = dagreGraph.node(n.id);
    return {
      ...n,
      position: {
        x: pos.x - (n.width ?? 160) / 2,
        y: pos.y - (n.height ?? 80) / 2,
      },
    };
  });
}

export function BlockingGraph({ targetId, sessions, edges }: Props) {
  // ✅ ALL HOOKS FIRST (no early returns above this)
  const [selectedPid, setSelectedPid] = useState<number | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [killing, setKilling] = useState(false);
  const toast = useAppToast();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmTerminate, setConfirmTerminate] = useState(false);

  const blockerPids = useMemo(
    () => new Set(edges.map((e) => e.blocker_pid)),
    [edges]
  );

  const blockedPids = useMemo(
    () => new Set(edges.map((e) => e.blocked_pid)),
    [edges]
  );

  const waitMap = useMemo(() => {
    const map = new Map<number, number>();
    edges.forEach((e) => {
      map.set(
        e.blocked_pid,
        Math.max(map.get(e.blocked_pid) || 0, e.wait_s)
      );
    });
    return map;
  }, [edges]);

  const nodes: Node[] = useMemo(() => {
    return sessions
      .filter(
        (s) => blockerPids.has(s.pid) || blockedPids.has(s.pid)
      )
      .map((s) => {
        const isBlocked = blockedPids.has(s.pid);
        const isBlocker = blockerPids.has(s.pid);
        const wait = waitMap.get(s.pid) || 0;

        const width = Math.min(220, 140 + wait * 2);

        return {
          id: String(s.pid),
          width,
          height: 80,
          position: { x: 0, y: 0 },
          data: {
            label: (
              <div className="leading-tight">
                <div className="font-semibold text-sm">
                  PID {s.pid}
                </div>

                <div className="text-[11px] text-zinc-400 truncate">
                  {s.application_name || "unknown"}
                </div>

                <div
                  className={`text-[11px] mt-1 ${
                    isBlocked
                      ? "text-red-400"
                      : isBlocker
                      ? "text-emerald-400"
                      : "text-zinc-400"
                  }`}
                >
                  {isBlocked
                    ? "blocked"
                    : isBlocker
                    ? "blocking"
                    : s.state}
                </div>

                {isBlocked && (
                  <div className="mt-1 inline-block rounded bg-red-500/20 px-2 py-[1px] text-[10px] text-red-300">
                    wait {wait}s
                  </div>
                )}
              </div>
            ),
          },
          style: {
            background: isBlocked
              ? "#1f1416"
              : isBlocker
              ? "#0f1f1a"
              : "#18181b",
            border: isBlocked
              ? "1px solid #7f1d1d"
              : isBlocker
              ? "1px solid #065f46"
              : "1px solid #27272a",
            borderRadius: 10,
            padding: 8,
            color: "#fafafa",
            cursor: "pointer",
          },
        };
      });
  }, [sessions, blockerPids, blockedPids, waitMap]);

  const rfEdges: Edge[] = useMemo(
    () =>
      edges.map((e, i) => ({
        id: `e-${i}`,
        source: String(e.blocker_pid),
        target: String(e.blocked_pid),
        animated: true,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#f87171",
        },
        style: {
          stroke: "#f87171",
          strokeWidth: 1.5,
        },
      })),
    [edges]
  );

  const layoutedNodes = useMemo(
    () => layoutGraph(nodes, rfEdges),
    [nodes, rfEdges]
  );

  const selectedSession = useMemo(
    () => sessions.find((s) => s.pid === selectedPid),
    [sessions, selectedPid]
  );

  // ------------------------------------------------------------
  // RENDER (conditional JSX is SAFE)
  // ------------------------------------------------------------
  if (!edges.length) {
    return (
      <div className="text-sm text-zinc-400 mb-6">
        No blocking detected.
      </div>
    );
  }


  return (
    <div className="mb-6 grid grid-cols-[1fr_320px] gap-4">
      <div className="h-[420px] rounded-2xl ring-1 ring-zinc-800 overflow-hidden bg-zinc-950">
        <ReactFlow
          nodes={layoutedNodes}
          edges={rfEdges}
          fitView
          onNodeClick={(_, n) => setSelectedPid(Number(n.id))}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={20} size={1} color="#27272a" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      <div className="rounded-2xl bg-zinc-900/60 ring-1 ring-zinc-800 p-4">
        {!selectedSession ? (
          <div className="text-sm text-zinc-400">
            Click a node to see session details
          </div>
        ) : (
          <>
            <div className="text-sm font-semibold mb-3">
              Session PID {selectedSession.pid}
            </div>

            <div className="space-y-2 text-sm">
              <div><b>User:</b> {selectedSession.usename}</div>
              <div><b>App:</b> {selectedSession.application_name}</div>
              <div><b>State:</b> {selectedSession.state}</div>
              <div><b>Query age:</b> {selectedSession.query_age_s}s</div>
              <div><b>Txn age:</b> {selectedSession.txn_age_s}s</div>
              <div><b>Wait:</b> {selectedSession.wait_event_type || "-"}</div>
            </div>

            <div className="mt-3 text-xs text-zinc-400">
              Query
            </div>
            <div className="mt-1 rounded bg-zinc-950 p-2 text-xs break-all">
              {selectedSession.query}
            </div>

            {blockerPids.has(selectedSession.pid) && (
              <div className="mt-4 space-y-2">
                    <button
                        onClick={() => setConfirmCancel(true)}
                        disabled={cancelling}
                        className="w-full rounded-xl bg-amber-600 hover:bg-amber-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                    >
                        {cancelling ? "Cancelling…" : "Cancel Query"}
                    </button>

                    <button
                        onClick={() => setConfirmTerminate(true)}
                        disabled={killing}
                        className="w-full rounded-xl bg-red-600 hover:bg-red-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                    >
                        {killing ? "Terminating…" : "Terminate Session"}
                    </button>
                </div>
            )}
          </>
        )}
      </div>
      <ConfirmDialog
        open={confirmCancel}
        title={`Cancel query on PID ${selectedSession?.pid}?`}
        description="This sends pg_cancel_backend. The session may continue if it ignores the signal."
        confirmText="Cancel Query"
        onCancel={() => setConfirmCancel(false)}
        onConfirm={async () => {
            if (!selectedSession) return;
            setConfirmCancel(false);
            setCancelling(true);
            try {
                const ok = await cancelSession(targetId, selectedSession.pid);
                ok
                    ? toast.pushSuccess(`Cancel signal sent to PID ${selectedSession.pid}`)
                    : toast.pushError(`Cancel failed for PID ${selectedSession.pid}`);
            } catch {
                toast.pushError("Cancel request failed");
            } finally {
                setCancelling(false);
            }
        }}
        />

        <ConfirmDialog
            open={confirmTerminate}
            title={`Terminate PID ${selectedSession?.pid}?`}
            description="This will forcibly kill the backend connection (pg_terminate_backend). Use only if cancel did not work."
            confirmText="Terminate Session"
            danger
            onCancel={() => setConfirmTerminate(false)}
            onConfirm={async () => {
                if (!selectedSession) return;
                setConfirmTerminate(false);
                setKilling(true);
                try {
                    const ok = await terminateSession(targetId, selectedSession.pid);
                    ok
                        ? toast.pushSuccess(`Session ${selectedSession.pid} terminated`)
                        : toast.pushError(`Failed to terminate PID ${selectedSession.pid}`);
                } catch {
                    toast.pushError("Terminate request failed");
                } finally {
                    setKilling(false);
                }
            }}
        />

    </div>
  );
}
