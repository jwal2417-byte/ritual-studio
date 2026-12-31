import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronsRight } from "lucide-react";
import { sfx } from "../lib/sound";
import { cn } from "../utils/cn";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Numbers that roll up to their value. */
export function CountUp({ value, format = (v) => String(Math.round(v)), duration = 1100 }: { value: number; format?: (v: number) => string; duration?: number }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (reducedMotion()) {
      from.current = value;
      setShown(value);
      return;
    }
    const started = performance.now();
    const a = from.current;
    let frame = requestAnimationFrame(function tick(now) {
      const p = Math.min(1, (now - started) / duration);
      const next = p === 1 ? value : a + (value - a) * (1 - Math.pow(1 - p, 4));
      from.current = next;
      setShown(next);
      if (p < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);
  return <>{format(shown)}</>;
}

/**
 * Ring colour stories. Each ring is a two-stop journey with a hot tip,
 * so a filled arc reads like a filament burning from the start point.
 * Mind = warm gold, Routine = magenta→violet, Control = cyan→mint.
 */
const RING_COLORS: { from: string; to: string; tip: string; glow: string }[] = [
  { from: "#ffe9a8", to: "#ff8a1f", tip: "#fff3c4", glow: "#ffb340" },
  { from: "#ffa8d8", to: "#8b5cf6", tip: "#ffd6f2", glow: "#c05cff" },
  { from: "#a8f4ff", to: "#22e39c", tip: "#d8fbff", glow: "#3fe0c8" },
];

/**
 * Three concentric activity rings: mind, routine, control.
 *
 * The orb stays dead centre — the rings are the halo around it, never
 * the subject. Each arc is built from four stacked layers so it reads
 * as a lit glass tube rather than a flat bar: a recessed track, a soft
 * bloom behind the fill, the gradient itself, and a bright travelling
 * cap that sits at the head of the arc.
 */
export function Rings({ values, size = 240, stroke = 13, children }: { values: [number, number, number]; size?: number; stroke?: number; children?: ReactNode }) {
  const id = useId().replace(/:/g, "");
  const [shown, setShown] = useState<[number, number, number]>([0, 0, 0]);
  const [a, b, c] = values;
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown([a, b, c]));
    return () => cancelAnimationFrame(frame);
  }, [a, b, c]);

  const gap = stroke + 4;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {/* Ambient bloom behind the whole assembly — brighter as rings close. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[-14%] rounded-full transition-opacity duration-700"
        style={{
          background: "radial-gradient(circle at 50% 50%, transparent 40%, rgba(170,140,255,0.09) 60%, transparent 78%)",
          opacity: 0.4 + (Math.min(...shown.filter((n) => n > 0), 1) || 0) * 0.6,
        }}
      />
      <svg width={size} height={size} className="-rotate-90 overflow-visible" aria-hidden>
        {RING_COLORS.map((ring, i) => {
          const r = size / 2 - stroke / 2 - i * gap;
          const length = 2 * Math.PI * r;
          const v = Math.min(1, Math.max(0, shown[i]));
          const done = v >= 0.999;
          // Where the arc currently ends, in degrees on the rotated circle.
          const capAngle = v * 360 - 90;
          const capR = r;
          const capX = size / 2 + capR * Math.cos((capAngle * Math.PI) / 180);
          const capY = size / 2 + capR * Math.sin((capAngle * Math.PI) / 180);
          return (
            <g key={ring.from}>
              <defs>
                <linearGradient id={`${id}-${i}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor={ring.from} />
                  <stop offset="1" stopColor={ring.to} />
                </linearGradient>
                {/* The arc's own light, fading out from the start of the sweep. */}
                <radialGradient id={`${id}-cap-${i}`}>
                  <stop offset="0" stopColor={ring.tip} stopOpacity="0.95" />
                  <stop offset="0.45" stopColor={ring.glow} stopOpacity="0.35" />
                  <stop offset="1" stopColor={ring.glow} stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Recessed track: a neutral, barely-there groove. An empty
                  ring must read as an empty channel — not as a muddy brown
                  band, which is what a warm tint over a purple card gives. */}
              <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#cdbfff" strokeOpacity="0.08" strokeWidth={stroke + 3} />
              <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#cdbfff" strokeOpacity="0.09" strokeWidth={stroke} />

              {/* Soft bloom under the fill — the light the arc casts on the card. */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={ring.glow}
                strokeOpacity={v > 0 ? 0.3 : 0}
                strokeWidth={stroke + 8}
                strokeLinecap="round"
                strokeDasharray={length}
                strokeDashoffset={length * (1 - v)}
                style={{ transition: "stroke-dashoffset 1.3s cubic-bezier(0.16,1,0.3,1), stroke-opacity 0.4s" }}
                filter="blur(5px)"
              />

              {/* The arc itself. */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={`url(#${id}-${i})`}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={length}
                strokeDashoffset={length * (1 - v)}
                strokeOpacity={v > 0 ? 1 : 0}
                style={{
                  transition: "stroke-dashoffset 1.3s cubic-bezier(0.16,1,0.3,1), stroke-opacity 0.3s",
                  filter: `drop-shadow(0 0 ${done ? 10 : 5}px ${ring.glow}${done ? "cc" : "88"})`,
                }}
              />

              {/* A soft sheen along the top of the tube — this is what makes
                  the arc read as a lit glass rod instead of a flat bar. */}
              {v > 0.02 && (
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke="#ffffff"
                  strokeOpacity={0.18}
                  strokeWidth={stroke * 0.3}
                  strokeLinecap="round"
                  strokeDasharray={`${length * v * 0.1} ${length}`}
                  strokeDashoffset={length * 0.025}
                  style={{ transition: "stroke-dashoffset 1.3s cubic-bezier(0.16,1,0.3,1)", transform: "rotate(-58deg)", transformOrigin: "50% 50%" }}
                />
              )}

              {/* Bright travelling cap at the head of the arc. */}
              {v > 0.02 && v < 0.999 && (
                <g style={{ transition: "opacity 0.3s" }}>
                  <circle cx={capX} cy={capY} r={stroke * 0.95} fill={`url(#${id}-cap-${i})`} opacity={0.9} />
                  <circle cx={capX} cy={capY} r={stroke * 0.26} fill={ring.tip} opacity={0.95} />
                </g>
              )}

              {/* A ring that is fully closed gets a settled, brighter halo. */}
              {done && (
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r + stroke / 2 + 1.5}
                  fill="none"
                  stroke={ring.tip}
                  strokeOpacity={0.3}
                  strokeWidth={1.5}
                />
              )}
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}


/**
 * Swipe to commit. A tap or the keyboard works too, so dragging is never required.
 */
export function SlideToCommit({ label, onCommit, compact = false }: { label: string; onCommit: () => void; compact?: boolean }) {
  const KNOB = compact ? 52 : 62;
  const track = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ from: number; moved: boolean } | null>(null);
  const [x, setX] = useState(0);
  const [done, setDone] = useState(false);
  const [dragging, setDragging] = useState(false);

  const max = () => (track.current ? track.current.clientWidth - KNOB - 14 : 0);

  const commit = useCallback(() => {
    if (done) return;
    setDone(true);
    setX(max());
    navigator.vibrate?.(14);
    sfx.commit();
    setTimeout(() => {
      onCommit();
      setDone(false);
      setX(0);
    }, 240);
  }, [done, onCommit]);

  return (
    <button
      ref={track}
      type="button"
      aria-label={label}
      className={cn("relative block w-full touch-pan-y select-none overflow-hidden rounded-full border border-line bg-surface-2", compact ? "h-16" : "h-[4.75rem]")}
      onClick={(e) => e.detail === 0 && commit()}
      onPointerDown={(e) => {
        drag.current = { from: e.clientX - x, moved: false };
        setDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current || done) return;
        const next = Math.max(0, Math.min(max(), e.clientX - drag.current.from));
        if (next > 6) drag.current.moved = true;
        setX(next);
      }}
      onPointerUp={() => {
        const state = drag.current;
        drag.current = null;
        setDragging(false);
        if (!state) return;
        if (!state.moved || x > max() * 0.7) commit();
        else setX(0);
      }}
      onPointerCancel={() => {
        drag.current = null;
        setDragging(false);
        setX(0);
      }}
    >
      <span
        aria-hidden
        className="btn-glow absolute inset-y-[6px] left-[6px] rounded-full"
        style={{ width: x + KNOB, transition: dragging ? "none" : "width 0.35s cubic-bezier(0.16,1,0.3,1)" }}
      />
      <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center pl-12 font-display text-xl font-bold tracking-tight">
        <span style={{ opacity: Math.max(0, 1 - x / 140) }}>{label}</span>
      </span>
      <span aria-hidden className="skeleton-shine pointer-events-none absolute inset-0 rounded-full opacity-40" />
      <span
        aria-hidden
        className="absolute left-[6px] top-[6px] grid place-items-center rounded-full bg-white text-[#2a1600] shadow-xl"
        style={{ width: KNOB, height: KNOB, transform: `translateX(${x}px)`, transition: dragging ? "none" : "transform 0.35s cubic-bezier(0.16,1,0.3,1)" }}
      >
        {done ? <Check className="h-7 w-7" strokeWidth={3} /> : <ChevronsRight className={cn("h-7 w-7", !dragging && "animate-nudge")} strokeWidth={2.5} />}
      </span>
    </button>
  );
}
