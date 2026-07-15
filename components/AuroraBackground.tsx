export function AuroraBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute -top-[14vw] -left-[8vw] w-[42vw] h-[42vw] max-w-[560px] max-h-[560px] rounded-full bg-accent/40 blur-[100px] animate-drift1" />
      <div className="absolute top-[8vw] -right-[12vw] w-[38vw] h-[38vw] max-w-[520px] max-h-[520px] rounded-full bg-cyan/35 blur-[100px] animate-drift2" />
      <div className="absolute bottom-[-10vw] left-[22vw] w-[30vw] h-[30vw] max-w-[420px] max-h-[420px] rounded-full bg-violet/30 blur-[90px] animate-drift3" />

      {/* Twinkling accent dots, matching the reference image */}
      <span className="absolute top-[24%] left-[19%] w-1.5 h-1.5 rounded-full bg-cyan/70 animate-twinkle" />
      <span className="absolute top-[52%] right-[24%] w-1 h-1 rounded-full bg-white/50 animate-twinkle" style={{ animationDelay: "0.6s" }} />
      <span className="absolute bottom-[30%] left-[8%] w-1 h-1 rounded-full bg-accent/60 animate-twinkle" style={{ animationDelay: "1.2s" }} />
      <span className="absolute top-[40%] right-[8%] w-1.5 h-1.5 rounded-full bg-cyan/60 animate-twinkle" style={{ animationDelay: "1.8s" }} />

      <div
        className="absolute inset-0 opacity-[0.025] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
