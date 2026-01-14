import { useEffect } from "react";

export type ToastType = "success" | "error" | "info";

export type Toast = {
  id: number;
  message: string;
  type: ToastType;
};

export function ToastItem({
  toast,
  onClose,
}: {
  toast: Toast;
  onClose: (id: number) => void;
}) {
  useEffect(() => {
    const t = setTimeout(() => onClose(toast.id), 4000);
    return () => clearTimeout(t);
  }, [toast.id, onClose]);

  const base =
    "pointer-events-auto rounded-xl px-4 py-3 text-sm shadow-lg ring-1";

  const styles: Record<ToastType, string> = {
    success: "bg-emerald-600 text-white ring-emerald-500/40",
    error: "bg-red-600 text-white ring-red-500/40",
    info: "bg-zinc-800 text-zinc-100 ring-zinc-700",
  };

  return (
    <div className={`${base} ${styles[toast.type]}`}>
      {toast.message}
    </div>
  );
}

export function ToastStack({
  toasts,
  onClose,
}: {
  toasts: Toast[];
  onClose: (id: number) => void;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] space-y-3">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onClose={onClose} />
      ))}
    </div>
  );
}
