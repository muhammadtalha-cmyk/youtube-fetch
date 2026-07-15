"use client";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import type { Toast } from "@/hooks/useToast";
import { cn } from "@/lib/utils";

const ICONS = { info: Info, error: AlertCircle, warn: AlertTriangle, success: CheckCircle2 };
const BORDER = { info: "border-l-cyan", error: "border-l-red-400", warn: "border-l-amber-400", success: "border-l-cyan" };

export function Toaster({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: string) => void }) {
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = ICONS[t.kind];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 14, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-xl border border-border-strong bg-panel-solid/95 backdrop-blur-2xl shadow-card px-4 py-3.5 border-l-[3px]",
                BORDER[t.kind]
              )}
            >
              <Icon className="h-4 w-4 mt-0.5 shrink-0 text-white/70" />
              <p className="text-sm text-white/90 flex-1">{t.message}</p>
              <button onClick={() => dismiss(t.id)} className="text-white/40 hover:text-white transition-colors">
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
