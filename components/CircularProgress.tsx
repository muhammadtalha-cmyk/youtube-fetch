"use client";
import { motion } from "framer-motion";
import { Check, Download, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface CircularProgressProps {
  percent: number | null;
  status: "fetching" | "queued" | "downloading" | "completed" | "failed";
  size?: number;
}

export function CircularProgress({ percent, status, size = 64 }: CircularProgressProps) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = status === "completed" ? 100 : percent ?? 0;
  const offset = circumference - (pct / 100) * circumference;
  const indeterminate = status === "fetching" || status === "queued" || percent == null;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className={cn(indeterminate && status !== "completed" && status !== "failed" && "animate-spin-slow")}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={4} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#progress-gradient)"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: indeterminate ? circumference * 0.7 : offset }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <defs>
          <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={status === "failed" ? "#ff6b6b" : "#6d8cff"} />
            <stop offset="100%" stopColor={status === "failed" ? "#ff9b6b" : "#3fe0d0"} />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        {status === "completed" ? (
          <Check className="h-5 w-5 text-cyan" />
        ) : status === "failed" ? (
          <X className="h-5 w-5 text-red-400" />
        ) : (
          <Download className="h-4 w-4 text-white/70" />
        )}
      </div>
    </div>
  );
}
