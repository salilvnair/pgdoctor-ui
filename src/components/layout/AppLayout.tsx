import type { ReactNode } from "react";
import { SideNav } from "./SideNav";
import { ToastStack } from "../ui/Toast";
import { useToast } from "../../hooks/useToast";
import { ToastContext } from "../../hooks/ToastContext";


export function AppLayout({ children }: { children: ReactNode }) {
  const toast = useToast();
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="flex min-h-screen">
        <SideNav />

        <main className="flex-1">
          <div className="max-w-7xl mx-auto px-6 py-6">
          <ToastStack toasts={toast.toasts} onClose={toast.remove} />
          <ToastContext.Provider value={toast}>
            {children}
          </ToastContext.Provider>
          </div>
        </main>
      </div>
    </div>
  );
}
