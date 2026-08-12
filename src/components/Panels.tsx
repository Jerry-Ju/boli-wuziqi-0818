import type { Move, Player } from "../game/logic";
import { playerName, pointName } from "../game/logic";

/* ---------- 回合指示卡 ---------- */
export function TurnCard({
  current,
  gameOver,
  winner,
  aiThinking,
  isAiTurn,
}: {
  current: Player;
  gameOver: boolean;
  winner: Player | 0 | null;
  aiThinking: boolean;
  isAiTurn: boolean;
}) {
  const status = gameOver
    ? winner === 0
      ? "平局收枰"
      : `${playerName(winner as Player)}获胜`
    : aiThinking
      ? " AI 思考中"
      : isAiTurn
        ? `${playerName(current)} · AI 执子`
        : `轮到 ${playerName(current)} 落子`;

  return (
    <div className="panel-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[0.68rem] font-medium tracking-[0.3em] text-ivorydim">当前回合</span>
        {aiThinking && (
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="thinking-dot h-1.5 w-1.5 rounded-full bg-goldbright"
                style={{ animationDelay: `${i * 0.18}s` }}
              />
            ))}
          </span>
        )}
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`mini-stone black h-11 w-11 transition-all duration-300 ${
              !gameOver && current === 1 ? "turn-ring scale-110" : gameOver && winner === 1 ? "turn-ring" : "opacity-50 scale-90"
            }`}
          />
          <span className="font-display text-lg text-ivory/70">对</span>
          <div
            className={`mini-stone white h-11 w-11 transition-all duration-300 ${
              !gameOver && current === 2 ? "turn-ring scale-110" : gameOver && winner === 2 ? "turn-ring" : "opacity-50 scale-90"
            }`}
          />
        </div>
        <p className={`flex-1 text-right font-display text-xl leading-tight ${gameOver ? "text-goldbright" : "text-ivory"}`}>
          {status}
        </p>
      </div>
    </div>
  );
}

/* ---------- 模式 / 执子选择 ---------- */
export function ModeControl({
  mode,
  onMode,
  side,
  onSide,
}: {
  mode: "pvp" | "ai";
  onMode: (m: "pvp" | "ai") => void;
  side: Player;
  onSide: (s: Player) => void;
}) {
  return (
    <div className="panel-card space-y-3 p-4">
      <div>
        <div className="mb-1.5 text-[0.68rem] font-medium tracking-[0.3em] text-ivorydim">对局模式</div>
        <div className="seg">
          <button className={mode === "pvp" ? "on" : ""} onClick={() => onMode("pvp")}>
            双人对弈
          </button>
          <button className={mode === "ai" ? "on" : ""} onClick={() => onMode("ai")}>
            人机对弈
          </button>
        </div>
      </div>
      {mode === "ai" && (
        <div className="fade-in">
          <div className="mb-1.5 text-[0.68rem] font-medium tracking-[0.3em] text-ivorydim">我方执子</div>
          <div className="seg">
            <button className={side === 1 ? "on" : ""} onClick={() => onSide(1)}>
              执黑 · 先手
            </button>
            <button className={side === 2 ? "on" : ""} onClick={() => onSide(2)}>
              执白 · 后手
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- 操作按钮 ---------- */
export function ActionBar({
  canUndo,
  onUndo,
  onRestart,
}: {
  canUndo: boolean;
  onUndo: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="flex gap-2.5">
      <button className="btn btn-ghost flex-1" onClick={onUndo} disabled={!canUndo}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
        </svg>
        悔棋
      </button>
      <button className="btn btn-primary flex-1" onClick={onRestart}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        重新开局
      </button>
    </div>
  );
}

/* ---------- 棋谱记录 ---------- */
export function HistoryList({ moves }: { moves: Move[] }) {
  const latestFirst = [...moves].reverse();
  return (
    <div className="panel-card p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[0.68rem] font-medium tracking-[0.3em] text-ivorydim">棋谱</span>
        <span className="font-latin text-xs tracking-widest text-gold/80">{moves.length} 手</span>
      </div>
      {latestFirst.length === 0 ? (
        <p className="py-4 text-center text-xs leading-relaxed text-ivorydim/80">
          虚位以待
          <br />
          点击棋盘交叉点落下第一子
        </p>
      ) : (
        <ol className="history-scroll max-h-44 space-y-0.5 overflow-y-auto pr-1">
          {latestFirst.map((m) => {
            const idx = moves.length - latestFirst.indexOf(m);
            const isLatest = idx === moves.length;
            return (
              <li
                key={`${m.r}-${m.c}-${idx}`}
                className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors ${
                  isLatest ? "bg-gold/12 text-goldbright" : "text-ivory/75 hover:bg-white/4"
                }`}
              >
                <span className="w-7 text-right font-latin text-xs text-ivorydim">{idx}.</span>
                <span className={`mini-stone h-3.5 w-3.5 ${m.player === 1 ? "black" : "white"}`} />
                <span className="font-latin text-sm tracking-[0.15em]">{pointName(m.r, m.c)}</span>
                {isLatest && <span className="ml-auto text-[0.6rem] tracking-widest text-gold/70">最新</span>}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
