"use client";
import { ButtonHTMLAttributes, forwardRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "accent" | "ghost";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "accent", children, disabled, onMouseDown, style, ...props }, ref) => {
    const [ripple, setRipple] = useState<{ x: number; y: number } | null>(null);

    return (
      <button
        ref={ref}
        disabled={disabled}
        onMouseDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setRipple({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 });
          onMouseDown?.(e);
        }}
        style={{ ...(ripple ? ({ "--rx": `${ripple.x}%`, "--ry": `${ripple.y}%` } as React.CSSProperties) : {}), ...style }}
        className={cn(
          "relative isolate overflow-hidden font-semibold text-sm rounded-xl px-6 py-3.5 transition-all duration-200",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-bright focus-visible:outline-offset-2",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          variant === "accent" &&
            "text-white bg-[linear-gradient(135deg,#6d8cff,#9b6bff_55%,#3fe0d0)] bg-[length:180%_180%] shadow-[0_10px_30px_-12px_rgba(109,140,255,0.55)] hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
          variant === "ghost" &&
            "text-white/70 bg-white/5 border border-border hover:border-border-strong hover:text-white hover:bg-white/10",
          className
        )}
        {...props}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
        {ripple && (
          <span
            className="absolute inset-0 pointer-events-none rounded-[inherit]"
            style={{
              background: `radial-gradient(circle at var(--rx) var(--ry), rgba(255,255,255,0.35) 0%, transparent 45%)`,
            }}
          />
        )}
      </button>
    );
  }
);
Button.displayName = "Button";
