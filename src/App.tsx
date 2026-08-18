import { useCallback, useEffect, useRef, useState } from "react";
import type { BoardState, Move, Player } from "./game/logic";
import { checkWin, createBoard, findAiMove, isFull, other } from "./game/logic";
import { sfx } from "./game/audio";
import Board from "./components/Board";
import { ActionBar, HistoryList, ModeControl, TurnCard } from "./components/Panels";
import { Ambient, Enso, LeftRail } from "./components/Decor";
import { GameOverModal, Toasts, type Toast } from "./components/Overlays";

const SCORE_KEY = "gomoku-glass-score-v1";
const MUTE_KEY = "gomoku-glass-muted-v1";

const formatTime = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none" />
      {muted ? (
        <>
          <line x1="16" y1="9" x2="22" y2="15" />
          <line x1="22" y1="9" x2="16" y2="15" />
        </>
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9.5 9.5 0 0 1 0 13" />
        </>
      )}
    </svg>
  );
}

export default function App() {
  const [board, setBoard] = useState<BoardState>(createBoard);
  const [history, setHistory] = useState<Move[]>([]);
  const [mode, setMode] = useState<"pvp" | "ai">("pvp");
  const [playerSide, setPlayerSide] = useState<Player>(1);
  const [winner, setWinner] = useState<Player | 0 | null>(null);
  const [winLine, setWinLine] = useState<Move[] | null>(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [score, setScore] = useState<{ b: number; w: number }>(() => {
    try {
      const raw = localStorage.getItem(SCORE_KEY);
      if (raw) return JSON.parse(raw) as { b: number; w: number };
    } catch { /* ignore */ }
    return { b: 0, w: 0 };
  });
  const [muted, setMuted] = useState(() => localStorage.getItem(MUTE_KEY) === "1");

  /* ---- 状态镜像 refs（供闭包内安全读取） ---- */
  const boardRef = useRef(board);
  const historyRef = useRef(history);
  const winnerRef = useRef(winner);
  const overlayTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    boardRef.current = board;
    historyRef.current = history;
    winnerRef.current = winner;
  });

  useEffect(() => () => window.clearTimeout(overlayTimer.current), []);
  useEffect(() => {
    sfx.setMuted(muted);
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  }, [muted]);
  useEffect(() => {
    localStorage.setItem(SCORE_KEY, JSON.stringify(score));
  }, [score]);

  const pushToast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2200);
  }, []);

  /* ---- 计时 ---- */
  const running = history.length > 0 && winner === null;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setElapsedMs((e) => e + 1000), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  /* ---- 落子 ---- */
  const place = useCallback((r: number, c: number) => {
    const b = boardRef.current;
    if (winnerRef.current !== null || b[r][c] !== 0) return;
    const player: Player = historyRef.current.length % 2 === 0 ? 1 : 2;
    const nb = b.map((row) => [...row]);
    nb[r][c] = player;
    const move: Move = { r, c, player };
    const line = checkWin(nb, r, c);
    setBoard(nb);
    setHistory((h) => [...h, move]);
    setAiThinking(false);
    if (line) {
      setWinner(player);
      setWinLine(line);
      setScore((s) => (player === 1 ? { ...s, b: s.b + 1 } : { ...s, w: s.w + 1 }));
      window.setTimeout(() => sfx.win(), 300);
      overlayTimer.current = window.setTimeout(() => setShowOverlay(true), 1350);
    } else if (isFull(nb)) {
      setWinner(0);
      window.setTimeout(() => sfx.draw(), 250);
      overlayTimer.current = window.setTimeout(() => setShowOverlay(true), 1000);
    } else {
      sfx.place(player);
    }
  }, []);
  const placeRef = useRef(place);
  placeRef.current = place;

  /* ---- AI 回合调度 ---- */
  useEffect(() => {
    if (mode !== "ai" || winner !== null) return;
    const aiColor = other(playerSide);
    const current: Player = history.length % 2 === 0 ? 1 : 2;
    if (current !== aiColor) return;
    setAiThinking(true);
    const t = window.setTimeout(() => {
      const mv = findAiMove(boardRef.current, aiColor);
      placeRef.current(mv.r, mv.c);
    }, 550 + Math.random() * 650);
    return () => {
      window.clearTimeout(t);
      setAiThinking(false);
    };
  }, [history, mode, playerSide, winner]);

  /* ---- 派生状态 ---- */
  const currentPlayer: Player = history.length % 2 === 0 ? 1 : 2;
  const gameOver = winner !== null;
  const aiColor = mode === "ai" ? other(playerSide) : null;
  const isAiTurn = mode === "ai" && !gameOver && currentPlayer === aiColor;
  const interactive = !gameOver && !aiThinking && !isAiTurn;
  const lastMove = history.length > 0 ? history[history.length - 1] : null;
  const timeStr = formatTime(elapsedMs);

  /* ---- 操作 ---- */
  const handleHumanPlace = (r: number, c: number) => {
    if (!interactive) return;
    place(r, c);
  };

  const resetGame = useCallback(
    (msg?: string) => {
      window.clearTimeout(overlayTimer.current);
      setBoard(createBoard());
      setHistory([]);
      setWinner(null);
      setWinLine(null);
      setShowOverlay(false);
      setElapsedMs(0);
      setAiThinking(false);
      if (msg) pushToast(msg);
    },
    [pushToast]
  );

  const handleRestart = () => {
    sfx.start();
    resetGame("新局开始 · 黑棋先行");
  };

  const handleUndo = () => {
    if (aiThinking || history.length === 0) return;
    window.clearTimeout(overlayTimer.current);
    const h = [...history];
    h.pop();
    if (mode === "ai" && h.length > 0) h.pop();
    if (winner !== null && winner !== 0) {
      setScore((s) => (winner === 1 ? { ...s, b: Math.max(0, s.b - 1) } : { ...s, w: Math.max(0, s.w - 1) }));
    }
    const nb = createBoard();
    h.forEach((m) => {
      nb[m.r][m.c] = m.player;
    });
    setBoard(nb);
    setHistory(h);
    setWinner(null);
    setWinLine(null);
    setShowOverlay(false);
    sfx.undo();
  };

  const handleMode = (m: "pvp" | "ai") => {
    if (m === mode) return;
    sfx.click();
    setMode(m);
    resetGame(m === "ai" ? "已切换到人机对弈" : "已切换到双人对弈");
  };

  const handleSide = (s: Player) => {
    if (s === playerSide) return;
    sfx.click();
    setPlayerSide(s);
    resetGame(s === 1 ? "已执黑 · 君先落子" : "已执白 · AI 先行");
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <Ambient />

      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col px-4 sm:px-6">
        {/* 顶栏 */}
        <header className="flex items-center justify-between py-4 sm:py-5">
          <div className="flex items-center gap-3">
            <div className="relative h-9 w-11">
              <span className="mini-stone black absolute left-0 top-0 h-8 w-8" />
              <span className="mini-stone white absolute left-3.5 top-1.5 h-7 w-7" />
            </div>
            <div>
              <div className="font-display text-[1.45rem] leading-none tracking-[0.08em] text-ivory">璃光五子棋</div>
              <div className="mt-1 font-latin text-[0.58rem] tracking-[0.44em] text-gold/75">GLASS GOMOKU</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2.5 rounded-full border border-gold/25 bg-panel/70 px-4 py-2 sm:flex">
              <span className="mini-stone black h-4 w-4" />
              <span className="font-latin text-sm tracking-widest text-ivory">
                {score.b} <span className="text-gold/60">:</span> {score.w}
              </span>
              <span className="mini-stone white h-4 w-4" />
            </div>
            <button
              className="btn btn-ghost !rounded-full !p-2.5"
              onClick={() => {
                setMuted((m) => !m);
                sfx.click();
              }}
              aria-label={muted ? "开启音效" : "关闭音效"}
              title={muted ? "开启音效" : "关闭音效"}
            >
              <SoundIcon muted={muted} />
            </button>
          </div>
        </header>

        {/* 主体：左题字 · 中棋盘 · 右面板 */}
        <main className="grid flex-1 grid-cols-1 items-start justify-items-center gap-5 pb-8 pt-1 lg:grid-cols-[auto_minmax(0,1fr)_330px] lg:gap-8">
          <LeftRail />

          <div className="relative w-full max-w-[min(94vw,600px)] lg:max-w-[min(100%,calc(100vh-190px),640px)]">
            <Enso />
            <Board
              board={board}
              lastMove={lastMove}
              winLine={winLine}
              currentPlayer={currentPlayer}
              interactive={interactive}
              onPlace={handleHumanPlace}
            />
          </div>

          <aside className="w-full max-w-[min(94vw,600px)] space-y-3 lg:max-w-none">
            <TurnCard
              current={currentPlayer}
              gameOver={gameOver}
              winner={winner}
              aiThinking={aiThinking}
              isAiTurn={isAiTurn}
            />
            <ModeControl mode={mode} onMode={handleMode} side={playerSide} onSide={handleSide} />
            <ActionBar canUndo={history.length > 0 && !aiThinking} onUndo={handleUndo} onRestart={handleRestart} />

            <div className="panel-card grid grid-cols-3 divide-x divide-gold/12 py-3 text-center">
              <div>
                <div className="font-latin text-lg leading-none text-goldbright">{history.length}</div>
                <div className="mt-1.5 text-[0.62rem] tracking-[0.3em] text-ivorydim">手数</div>
              </div>
              <div>
                <div className="font-latin text-lg leading-none text-goldbright">{timeStr}</div>
                <div className="mt-1.5 text-[0.62rem] tracking-[0.3em] text-ivorydim">用时</div>
              </div>
              <div>
                <div className="font-latin text-lg leading-none text-goldbright">
                  {score.b}
                  <span className="mx-0.5 text-xs text-gold/60">:</span>
                  {score.w}
                </div>
                <div className="mt-1.5 text-[0.62rem] tracking-[0.3em] text-ivorydim">战绩</div>
              </div>
            </div>

            <HistoryList moves={history} />
          </aside>
        </main>
      </div>

      <Toasts toasts={toasts} />
      {showOverlay && winner !== null && (
        <GameOverModal
          winner={winner}
          moves={history.length}
          timeStr={timeStr}
          mode={mode}
          playerSide={playerSide}
          onRestart={handleRestart}
          onView={() => {
            sfx.click();
            setShowOverlay(false);
          }}
        />
      )}
    </div>
  );
}
