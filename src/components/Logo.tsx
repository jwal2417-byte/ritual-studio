import { useId } from "react";
import { cn } from "../utils/cn";

/** A compact, glossy liquid-orb mark inspired by Ritual's living WebGL sphere. */
export function Logo({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 512 512" className={cn("h-9 w-9", className)} aria-hidden>
      <defs>
        <radialGradient id={\`\${id}-base\`} cx="0.32" cy="0.27" r="0.78">
          <stop offset="0" stopColor="#fff9e8" />
          <stop offset="0.12" stopColor="#ffc86a" />
          <stop offset="0.38" stopColor="#ff8a28" />
          <stop offset="0.64" stopColor="#fa3e91" />
          <stop offset="0.86" stopColor="#a52be0" />
          <stop offset="1" stopColor="#382078" />
        </radialGradient>
        <linearGradient id={\`\${id}-flow\`} x1="0.08" y1="0.12" x2="0.92" y2="0.9">
          <stop offset="0" stopColor="#ffe58a" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#ff6b43" stopOpacity="0.12" />
          <stop offset="0.62" stopColor="#ff2d9b" stopOpacity="0.78" />
          <stop offset="1" stopColor="#7b3dff" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id={\`\${id}-shine\`} cx="0.28" cy="0.2" r="0.55">
          <stop offset="0" stopColor="#fff" stopOpacity="0.72" />
          <stop offset="0.28" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={\`\${id}-shade\`} cx="0.42" cy="0.34" r="0.72">
          <stop offset="0.55" stopColor="#120c24" stopOpacity="0" />
          <stop offset="0.82" stopColor="#160b35" stopOpacity="0.18" />
          <stop offset="1" stopColor="#080611" stopOpacity="0.6" />
        </radialGradient>
        <filter id={\`\${id}-blur\`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <clipPath id={\`\${id}-clip\`}><circle cx="256" cy="256" r="190" /></clipPath>
      </defs>
      <circle cx="256" cy="256" r="190" fill="#ff4f9c" opacity="0.22" filter={\`url(#\${id}-blur)\`} />
      <circle cx="256" cy="256" r="190" fill={\`url(#\${id}-base)\`} />
      <g clipPath={\`url(#\${id}-clip)\`}>
        <path d="M70 165 C135 75 220 115 265 177 S385 247 449 163 L500 100 510 360 C430 420 360 355 292 393 S142 443 65 340Z" fill={\`url(#\${id}-flow)\`} opacity="0.88" />
        <path d="M80 300 C150 245 190 305 235 340 S340 370 430 275 C390 390 310 455 205 425 S90 380 80 300Z" fill="#6b35ff" opacity="0.28" />
        <path d="M115 125 C165 95 220 135 238 177 C250 207 220 220 190 201 C162 184 130 183 115 125Z" fill="#fff1bb" opacity="0.34" />
        <circle cx="190" cy="170" r="150" fill={\`url(#\${id}-shine)\`} />
      </g>
      <circle cx="256" cy="256" r="190" fill={\`url(#\${id}-shade)\`} />
      <ellipse cx="183" cy="148" rx="54" ry="29" fill="#fff" opacity="0.42" transform="rotate(-32 183 148)" />
      <ellipse cx="230" cy="118" rx="18" ry="8" fill="#fff" opacity="0.36" transform="rotate(-32 230 118)" />
      <circle cx="256" cy="256" r="188" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="3" />
    </svg>
  );
}
