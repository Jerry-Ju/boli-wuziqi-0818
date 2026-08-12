export const SIZE = 15;

export type Player = 1 | 2; // 1 = 黑, 2 = 白
export type Cell = 0 | Player;
export type BoardState = Cell[][];

export interface Move {
  r: number;
  c: number;
  player: Player;
}

export const createBoard = (): BoardState =>
  Array.from({ length: SIZE }, () => Array<Cell>(SIZE).fill(0));

export const inBounds = (r: number, c: number) =>
  r >= 0 && r < SIZE && c >= 0 && c < SIZE;

export const other = (p: Player): Player => (p === 1 ? 2 : 1);

export const playerName = (p: Player) => (p === 1 ? "黑棋" : "白棋");

/** 坐标记号：列 A–O，行 15–1（上→下） */
export const pointName = (r: number, c: number) =>
  `${String.fromCharCode(65 + c)}${SIZE - r}`;

const DIRS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

/** 检查 (r,c) 落子后是否成五，返回连珠的全部棋子 */
export function checkWin(board: BoardState, r: number, c: number): Move[] | null {
  const p = board[r][c];
  if (p === 0) return null;
  for (const [dr, dc] of DIRS) {
    const line: Move[] = [{ r, c, player: p }];
    for (const sign of [1, -1]) {
      let nr = r + dr * sign;
      let nc = c + dc * sign;
      while (inBounds(nr, nc) && board[nr][nc] === p) {
        line.push({ r: nr, c: nc, player: p });
        nr += dr * sign;
        nc += dc * sign;
      }
    }
    if (line.length >= 5) {
      line.sort((a, b) => a.r - b.r || a.c - b.c);
      return line;
    }
  }
  return null;
}

export const isFull = (board: BoardState) =>
  board.every((row) => row.every((v) => v !== 0));

/* ================= AI（启发式评估） ================= */

function evalPoint(board: BoardState, r: number, c: number, p: Player): number {
  let total = 0;
  for (const [dr, dc] of DIRS) {
    let count = 1;
    let openEnds = 0;
    for (const sign of [1, -1]) {
      let nr = r + dr * sign;
      let nc = c + dc * sign;
      while (inBounds(nr, nc) && board[nr][nc] === p) {
        count++;
        nr += dr * sign;
        nc += dc * sign;
      }
      if (inBounds(nr, nc) && board[nr][nc] === 0) openEnds++;
    }
    total += patternScore(count, openEnds);
  }
  return total;
}

function patternScore(count: number, openEnds: number): number {
  if (count >= 5) return 1_000_000;
  if (openEnds === 0) return 0;
  switch (count) {
    case 4:
      return openEnds === 2 ? 150_000 : 12_000;
    case 3:
      return openEnds === 2 ? 10_000 : 800;
    case 2:
      return openEnds === 2 ? 500 : 80;
    default:
      return openEnds === 2 ? 40 : 8;
  }
}

/** 为 AI 选择一个落子点：进攻 + 防守加权，候选限定在已有棋子附近 */
export function findAiMove(board: BoardState, ai: Player): { r: number; c: number } {
  const human = other(ai);
  const hasStone = board.some((row) => row.some((v) => v !== 0));
  if (!hasStone) return { r: 7, c: 7 };

  const candidates = new Set<number>();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && board[nr][nc] === 0) candidates.add(nr * SIZE + nc);
        }
      }
    }
  }

  let best = { r: 7, c: 7 };
  let bestScore = -Infinity;
  for (const key of candidates) {
    const r = Math.floor(key / SIZE);
    const c = key % SIZE;
    const attack = evalPoint(board, r, c, ai);
    const defend = evalPoint(board, r, c, human) * 1.05;
    const center = Math.max(0, 7 - Math.max(Math.abs(r - 7), Math.abs(c - 7))) * 3;
    const score = attack + defend + center + Math.random() * 4;
    if (score > bestScore) {
      bestScore = score;
      best = { r, c };
    }
  }
  return best;
}
