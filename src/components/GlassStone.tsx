import type { CSSProperties } from "react";

interface Props {
  color: "black" | "white";
  style?: CSSProperties;
  className?: string;
  /** 落子涟漪（仅最新一手） */
  ripple?: boolean;
  /** 最新一手金点标记 */
  last?: boolean;
}

/** 玻璃质感的棋子：多层径向高光 + backdrop-blur 透出木纹 */
export default function GlassStone({ color, style, className = "", ripple, last }: Props) {
  return (
    <div className={`stone ${color} ${className}`} style={style} aria-hidden="true">
      {last && <span className="last-dot" />}
      {ripple && <span className="ripple" />}
    </div>
  );
}
