/** 轻量 WebAudio 音效引擎：落子声、胜负提示音等 */
let ctx: AudioContext | null = null;
let muted = false;

function ensure(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  dur: number,
  opts: { type?: OscillatorType; gain?: number; slideTo?: number; delay?: number } = {}
) {
  const ac = ensure();
  if (!ac || muted) return;
  const { type = "sine", gain = 0.12, slideTo, delay = 0 } = opts;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function thock(dur: number, gain: number, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1900;
  filter.Q.value = 0.9;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  setMuted(m: boolean) {
    muted = m;
  },
  isMuted: () => muted,
  /** 落子：玻璃清脆声 + 木质低沉声 */
  place(player: 1 | 2) {
    const base = player === 1 ? 170 : 230;
    tone(base, 0.11, { type: "sine", gain: 0.16, slideTo: base * 0.55 });
    tone(base * 3.1, 0.06, { type: "triangle", gain: 0.05 });
    thock(0.07, 0.14);
  },
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone(f, 0.32, { type: "triangle", gain: 0.11, delay: i * 0.13 })
    );
    thock(0.25, 0.05, 0.02);
  },
  draw() {
    tone(392, 0.3, { type: "triangle", gain: 0.1 });
    tone(311.1, 0.4, { type: "triangle", gain: 0.1, delay: 0.18 });
  },
  undo() {
    tone(340, 0.09, { type: "sine", gain: 0.08, slideTo: 210 });
  },
  click() {
    tone(620, 0.05, { type: "triangle", gain: 0.05 });
  },
  start() {
    tone(440, 0.1, { type: "sine", gain: 0.08 });
    tone(660, 0.14, { type: "sine", gain: 0.08, delay: 0.09 });
  },
};
