"use client";
import { useCallback, useState } from "react";

export interface Toast {
  id: string;
  message: string;
  kind: "info" | "error" | "warn" | "success";
}

let counter = 0;

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, kind: Toast["kind"] = "info") => {
      const id = `t${Date.now()}-${counter++}`;
      setToasts((t) => [...t, { id, message, kind }]);
      setTimeout(() => dismiss(id), 4200);
    },
    [dismiss]
  );

  return { toasts, toast, dismiss };
}
