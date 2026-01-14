import { createContext, useContext } from "react";
import { useToast } from "./useToast";

export const ToastContext = createContext<
  ReturnType<typeof useToast> | null
>(null);

export function useAppToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("ToastContext not mounted");
  return ctx;
}
