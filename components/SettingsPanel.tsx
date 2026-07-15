"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import { cn } from "@/lib/utils";

export function SettingsPanel() {
  const [open, setOpen] = useState(false);
  const { settings, update, reset } = useSettings();

  return (
    <section className="mt-8">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 rounded-xl border border-border bg-panel px-4 py-3.5 text-sm font-semibold hover:border-border-strong hover:bg-white/5 transition-colors"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-white/40" />
          Settings
        </span>
        <ChevronDown className={cn("h-4 w-4 text-white/40 transition-transform", open && "rotate-180 text-cyan")} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-xl border border-border bg-panel p-4 flex flex-col gap-4">
              <div className="flex flex-col gap-2 max-w-xs">
                <label className="text-xs text-white/50 font-medium">Default quality on load</label>
                <input
                  value={settings.defaultFormat}
                  onChange={(e) => update({ defaultFormat: e.target.value })}
                  className="input-base font-mono text-sm"
                  placeholder="e.g. 1080"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-white/80 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={settings.defaultEngineV2}
                  onChange={(e) => update({ defaultEngineV2: e.target.checked })}
                  className="h-4 w-4 accent-accent"
                />
                Default to the v2 engine
              </label>
              <label className="flex items-center gap-2 text-sm text-white/80 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={settings.reduceMotion}
                  onChange={(e) => update({ reduceMotion: e.target.checked })}
                  className="h-4 w-4 accent-accent"
                />
                Reduce motion
              </label>
              <button
                onClick={reset}
                className="w-fit text-xs font-mono text-white/50 hover:text-white border border-border rounded-lg px-3 py-2 hover:border-border-strong transition-colors"
              >
                Reset to defaults
              </button>
              <p className="text-xs text-white/30">Saved locally in this browser — never sent to the backend.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
