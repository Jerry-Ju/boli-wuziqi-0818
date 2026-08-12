import { useMemo } from "react";

/** 浮尘微粒 + 噪点，营造空气感 */
export function Ambient() {
  const motes = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        size: 2 + Math.random() * 3.5,
        dur: 26 + Math.random() * 34,
        delay: -Math.random() * 40,
        o: 0.12 + Math.random() * 0.22,
        sway: `${(Math.random() - 0.5) * 90}px`,
        gold: Math.random() > 0.45,
      })),
    []
  );
  return (
    <>
      {motes.map((m) => (
        <span
          key={m.id}
          className="mote"
          style={{
            left: m.left,
            width: m.size,
            height: m.size,
            background: m.gold ? "rgba(240,200,120,0.8)" : "rgba(143,208,184,0.7)",
            boxShadow: `0 0 ${m.size * 2.5}px ${m.gold ? "rgba(240,200,120,0.5)" : "rgba(143,208,184,0.4)"}`,
            animationDuration: `${m.dur}s`,
            animationDelay: `${m.delay}s`,
            ["--o" as string]: m.o,
            ["--sway" as string]: m.sway,
          }}
        />
      ))}
      <div className="noise-layer" />
    </>
  );
}

/** 棋盘背后的禅意圆相（圆相笔触，缓慢旋转） */
export function Enso() {
  return (
    <svg
      className="enso left-1/2 top-1/2 z-0 h-[118%] w-[118%] -translate-x-1/2 -translate-y-1/2 opacity-[0.13]"
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      <circle
        cx="100"
        cy="100"
        r="86"
        fill="none"
        stroke="#d9a94f"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="470 70"
        transform="rotate(-70 100 100)"
      />
      <circle cx="100" cy="100" r="86" fill="none" stroke="#8fd0b8" strokeWidth="1.4" strokeDasharray="2 14" opacity="0.8" />
    </svg>
  );
}

/** 左侧竖排题字 + 印章 */
export function LeftRail() {
  return (
    <aside className="hidden flex-col items-center justify-between py-2 lg:flex">
      <div className="flex flex-col items-center gap-5">
        <h1 className="vertical-title text-[clamp(2.6rem,4.2vw,3.9rem)] leading-none text-ivory">
          五子棋
        </h1>
        <span className="font-latin text-[0.7rem] tracking-[0.5em] text-gold/75 [writing-mode:vertical-rl]">
          GOMOKU
        </span>
      </div>
      <div className="flex flex-col items-center gap-6">
        <div className="seal h-14 w-14 text-3xl">弈</div>
        <p className="max-w-[9rem] text-center text-[0.7rem] leading-relaxed text-ivorydim/85">
          横、竖、斜任一方向
          <br />
          先连成五子者胜
          <br />
          <span className="text-gold/70">黑先 · 白后</span>
        </p>
      </div>
    </aside>
  );
}
