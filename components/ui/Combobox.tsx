"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  code: string;
  name: string;
}

interface ComboboxProps {
  label: string;
  value: string;
  placeholder?: string;
  options: ComboboxOption[];
  extraOption?: ComboboxOption; // e.g. "Default (original)"
  onChange: (value: string) => void;
  className?: string;
}

export function Combobox({ label, value, placeholder, options, extraOption, onChange, className }: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const allOptions = useMemo(() => (extraOption ? [extraOption, ...options] : options), [options, extraOption]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allOptions.slice(0, 8);
    return allOptions.filter((o) => o.code.toLowerCase().includes(q) || o.name.toLowerCase().includes(q)).slice(0, 8);
  }, [query, allOptions]);

  const current = allOptions.find((o) => o.code === value);

  return (
    <div className={cn("flex flex-col gap-2 relative", className)} ref={ref}>
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-white/50">
        {label}
      </label>
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30 pointer-events-none" />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          autoComplete="off"
          className="input-base w-full pl-10 font-mono"
          placeholder={placeholder || "Search…"}
          value={open ? query : current?.name || value}
          onFocus={() => {
            setOpen(true);
            setQuery("");
          }}
          onChange={(e) => setQuery(e.target.value)}
        />

        <AnimatePresence>
          {open && (
            <motion.ul
              role="listbox"
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="absolute z-30 mt-2 w-full max-h-64 overflow-y-auto rounded-xl border border-border-strong bg-panel-solid/95 backdrop-blur-2xl shadow-card p-1.5"
            >
              {filtered.length === 0 && <li className="px-3 py-2.5 text-sm text-white/40">No matches</li>}
              {filtered.map((opt) => (
                <li key={opt.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={opt.code === value}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onChange(opt.code);
                      setOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-2.5 text-left px-3 py-2.5 rounded-lg text-sm transition-colors",
                      opt.code === value ? "bg-accent/20 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {opt.code && <span className="font-mono text-xs text-cyan min-w-[42px]">{opt.code}</span>}
                    <span>{opt.name}</span>
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
