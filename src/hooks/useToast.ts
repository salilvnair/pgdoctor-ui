import { useCallback, useState } from "react";
import type { Toast, ToastType } from "../components/ui/Toast";

let id = 0;

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((message: string, type: ToastType) => {
    const toast: Toast = { id: ++id, message, type };
    setToasts((t) => [...t, toast]);
  }, []);

  const remove = useCallback((toastId: number) => {
    setToasts((t) => t.filter((x) => x.id !== toastId));
  }, []);

  return {
    toasts,
    pushSuccess: (m: string) => push(m, "success"),
    pushError: (m: string) => push(m, "error"),
    pushInfo: (m: string) => push(m, "info"),
    remove,
  };
}
