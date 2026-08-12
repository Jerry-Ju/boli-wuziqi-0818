import { useCallback, useRef, useState } from "react";
import type { BoardState, Move, Player } from "../game/logic";
import { SIZE, pointName } from "../game/logic";
import GlassStone from "./GlassStone";

/** 棋盘坐标系：viewBox 1500×1500，边距 50，格距 100 */
const M = 50;
const STEP = 100;
const coord = (i: number) => M + i * STEP;
const pct = (v: number) => `${(v / 1500) * 100}%`;
const STONE_W = `${(88 / 1500) * 100}%`;

const STAR_POINTS = [3, 7, 11];
const LETTERS = Array.from({ length: SIZE }, (_, i) => String.fromCharCode(65 + i));

interface Props {
  board: BoardState;
  lastMove: Move | null;
  winLine: Move[] | null;
  currentPlayer: Player;
  interactive: boolean;
  onPlace: (r: number, c: number) => void;
}

export default function Board({ board, lastMove, winLine, currentPlayer, interactive, onPlace }: Props) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null);

  const locate = useCallback((e: { clientX: number; clientY: number }): { r: number; c: number } | null => {
    const el = surfaceRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1500;
    const y = ((e.clientY - rect.top) / rect.height) * 1500;
    const c = Math.round((x - M) / STEP);
    const r = Math.round((y - M) / STEP);
    if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) return null;
    const dx = x - coord(c);
    const dy = y - coord(r);
    if (Math.hypot(dx, dy) > STEP * 0.5) return null;
    return { r, c };
  }, []);

  const handleMove = useCallback(
    (e: React.PointerEvent) => {
      if (!interactive) {
        setHover(null);
        return;
      }
      setHover(locate(e));
    },
    [interactive, locate]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      if (!interactive) return;
      const p = locate(e);
      if (p) onPlace(p.r, p.c);
    },
    [interactive, locate, onPlace]
  );

  const hoverEmpty = hover && board[hover.r][hover.c] === 0;

  return (
    <div className="board-frame rise-in">
      <div
        ref={surfaceRef}
        className={`board-surface ${interactive ? "clickable" : ""}`}
        onPointerMove={handleMove}
        onPointerLeave={() => setHover(null)}
        onClick={handleClick}
        role="grid"
        aria-label="五子棋棋盘"
      >
        {/* 网格 / 坐标 / 星位 */}
        <svg className="grid-svg" viewBox="0 0 1500 1500" aria-hidden="true">
          {LETTERS.map((L, i) => (
            <text
              key={`t${i}`}
              x={coord(i)}
              y={32}
              textAnchor="middle"
              fontSize={27}
              fill="rgba(58,33,10,0.62)"
              fontFamily="Marcellus, serif"
            >
              {L}
            </text>
          ))}
          {LETTERS.map((L, i) => (
            <text
              key={`b${i}`}
              x={coord(i)}
              y={1488}
              textAnchor="middle"
              fontSize={27}
              fill="rgba(58,33,10,0.42)"
              fontFamily="Marcellus, serif"
            >
              {L}
            </text>
          ))}
          {Array.from({ length: SIZE }, (_, i) => (
            <text
              key={`l${i}`}
              x={27}
              y={coord(i) + 9}
              textAnchor="middle"
              fontSize={27}
              fill="rgba(58,33,10,0.62)"
              fontFamily="Marcellus, serif"
            >
              {SIZE - i}
            </text>
          ))}
          {Array.from({ length: SIZE }, (_, i) => (
            <text
              key={`r${i}`}
              x={1473}
              y={coord(i) + 9}
              textAnchor="middle"
              fontSize={27}
              fill="rgba(58,33,10,0.42)"
              fontFamily="Marcellus, serif"
            >
              {SIZE - i}
            </text>
          ))}

          <g stroke="rgba(56,32,10,0.66)" strokeWidth={2}>
            {LETTERS.map((_, i) => (
              <line key={`v${i}`} x1={coord(i)} y1={M} x2={coord(i)} y2={1450} />
            ))}
            {LETTERS.map((_, i) => (
              <line key={`h${i}`} x1={M} y1={coord(i)} x2={1450} y2={coord(i)} />
            ))}
          </g>
          <rect x={M} y={M} width={1400} height={1400} fill="none" stroke="rgba(48,26,8,0.8)" strokeWidth={4.5} />

          {STAR_POINTS.flatMap((r) =>
            STAR_POINTS.map((c) => (
              <circle key={`s${r}${c}`} cx={coord(c)} cy={coord(r)} r={9.5} fill="rgba(50,28,9,0.78)" />
            ))
          )}

          {winLine && winLine.length >= 2 && (
            <line
              className="win-line"
              x1={coord(winLine[0].c)}
              y1={coord(winLine[0].r)}
              x2={coord(winLine[winLine.length - 1].c)}
              y2={coord(winLine[winLine.length - 1].r)}
              strokeDasharray={1600}
              style={{ ["--len" as string]: 1600 }}
            />
          )}
        </svg>

        {/* 已落棋子 */}
        {board.map((row, r) =>
          row.map((cell, c) => {
            if (cell === 0) return null;
            const isLast = lastMove !== null && lastMove.r === r && lastMove.c === c;
            const isWin = winLine?.some((m) => m.r === r && m.c === c) ?? false;
            return (
              <GlassStone
                key={`${r}-${c}`}
                color={cell === 1 ? "black" : "white"}
                className={isWin ? "winning" : ""}
                ripple={isLast && !winLine}
                last={isLast && !winLine}
                style={{ left: pct(coord(c)), top: pct(coord(r)), width: STONE_W, aspectRatio: "1" }}
              />
            );
          })
        )}

        {/* 悬停预览 */}
        {interactive && hoverEmpty && (
          <GlassStone
            color={currentPlayer === 1 ? "black" : "white"}
            className="ghost"
            style={{ left: pct(coord(hover.c)), top: pct(coord(hover.r)), width: STONE_W, aspectRatio: "1" }}
          />
        )}
      </div>

      {/* 悬停坐标提示 */}
      <div
        className={`pointer-events-none absolute right-4 top-3 z-10 rounded-md border border-gold/30 bg-ink/80 px-2.5 py-1 font-latin text-xs tracking-[0.2em] text-goldbright transition-all duration-200 ${
          interactive && hoverEmpty ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"
        }`}
      >
        {hover ? pointName(hover.r, hover.c) : ""}
      </div>
    </div>
  );
}
