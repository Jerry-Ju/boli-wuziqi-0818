import type { Player } from "../game/logic";
import { playerName } from "../game/logic";

export interface Toast {
  id: number;
  text: string;
}

export function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="pointer-events-none fixed left-1/2 top-5 z-[70] flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast rounded-full border border-gold/40 bg-ink-2/95 px-5 py-2 text-sm font-medium tracking-wider text-goldbright shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

function Sparks() {
  const sparks = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 70 + Math.random() * 90;
    return {
      i,
      sx: `${Math.cos(angle) * dist}px`,
      sy: `${Math.sin(angle) * dist - 30}px`,
      d: `${Math.random() * 0.9}s`,
      left: `${44 + Math.random() * 12}%`,
      top: `${30 + Math.random() * 10}%`,
      gold: Math.random() > 0.3,
      size: 4 + Math.random() * 4,
    };
  });
  return (
    <>
      {sparks.map((s) => (
        <span
          key={s.i}
          className="spark"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            background: s.gold ? "#f0c878" : "#8fd0b8",
            boxShadow: `0 0 8px ${s.gold ? "rgba(240,200,120,0.9)" : "rgba(143,208,184,0.8)"}`,
            ["--sx" as string]: s.sx,
            ["--sy" as string]: s.sy,
            ["--d" as string]: s.d,
          }}
        />
      ))}
    </>
  );
}

export function GameOverModal({
  winner,
  moves,
  timeStr,
  mode,
  playerSide,
  onRestart,
  onView,
}: {
  winner: Player | 0;
  moves: number;
  timeStr: string;
  mode: "pvp" | "ai";
  playerSide: Player;
  onRestart: () => void;
  onView: () => void;
}) {
  const isDraw = winner === 0;
  const title = isDraw
    ? "平局收枰"
    : mode === "ai"
      ? winner === playerSide
        ? "君已得胜"
        : "AI 略胜一筹"
      : `${playerName(winner)}获胜`;
  const sub = isDraw
    ? "棋盘已满，势均力敌"
    : mode === "ai" && winner === playerSide
      ? "五珠连辉，恭喜取胜"
      : "五子相连，胜负已分";

  return (
    <div className="overlay-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(5,9,8,0.7)] p-4 backdrop-blur-[5px]">
      <div className="overlay-card relative w-full max-w-sm overflow-hidden rounded-2xl border border-gold/30 bg-[linear-gradient(165deg,rgba(26,40,34,0.97),rgba(13,20,17,0.98))] px-7 pb-7 pt-9 text-center shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
        {!isDraw && <Sparks />}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />

        <div className="relative flex justify-center">
          <div className={`seal stamp h-24 w-24 text-6xl ${isDraw ? "!bg-[linear-gradient(150deg,#7a8a84,#5a6a64,#48564f)]" : ""}`}>
            {isDraw ? "和" : "胜"}
          </div>
        </div>

        <h2 className="mt-5 font-display text-3xl tracking-[0.12em] text-ivory">{title}</h2>
        <p className="mt-1.5 text-sm text-ivorydim">{sub}</p>

        <div className="mx-auto mt-5 flex w-fit items-center gap-4 rounded-lg border border-gold/15 bg-ink/50 px-5 py-2.5">
          <div className="text-center">
            <div className="font-latin text-xl text-goldbright">{moves}</div>
            <div className="text-[0.62rem] tracking-[0.25em] text-ivorydim">总手数</div>
          </div>
          <div className="h-7 w-px bg-gold/20" />
          <div className="text-center">
            <div className="font-latin text-xl text-goldbright">{timeStr}</div>
            <div className="text-[0.62rem] tracking-[0.25em] text-ivorydim">用时</div>
          </div>
        </div>

        <div className="mt-6 flex gap-2.5">
          <button className="btn btn-ghost flex-1" onClick={onView}>
            回看棋局
          </button>
          <button className="btn btn-primary flex-1" onClick={onRestart}>
            再来一局
          </button>
        </div>
      </div>
    </div>
  );
}
