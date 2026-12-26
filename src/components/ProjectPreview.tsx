import type { CSSProperties, ReactNode } from "react";
import type { projects } from "@/projects";

type Href = (typeof projects)[number]["href"];

/** Staggers a part's animation after the ones before it. */
const order = (i: number) => ({ "--i": i }) as CSSProperties;

const BARS = [38, 56, 46, 72, 62, 88, 100];
const BOOKS = [
  { x: 74, width: 26, height: 86 },
  { x: 104, width: 34, height: 100 },
  { x: 142, width: 22, height: 76 },
  { x: 168, width: 38, height: 94 },
  { x: 210, width: 28, height: 82 },
];
const TASKS = [120, 88, 104];
const PLANTS = [
  { x: 78, y: 88, r: 6 },
  { x: 118, y: 46, r: 9 },
  { x: 164, y: 78, r: 13 },
  { x: 206, y: 40, r: 6 },
  { x: 244, y: 90, r: 9 },
];
const SOUND = [16, 30, 52, 36, 70, 92, 60, 84, 48, 66, 34, 50, 24, 14];
const QUALITY = [8, 8, 14, 14, 20, 20, 20];
const BUBBLES = [
  { x: 72, width: 112 },
  { x: 150, width: 98 },
  { x: 72, width: 76 },
];
const FRAMES = [30, 26, 32, 28, 96, 30, 27, 72, 31, 26, 29, 30];

const art: Record<Href, ReactNode> = {
  "/admin": (
    <>
      <path className="art-faint" d="M50 125H270" />
      {BARS.map((height, i) => (
        <rect key={i} className="art-bar" style={order(i)} x={56 + i * 31} y={124 - height} width="20" height={height} rx="3" />
      ))}
    </>
  ),
  "/shop": (
    <>
      <path className="art-faint" d="M50 125H270" />
      {BOOKS.map(({ x, width, height }, i) => (
        <g key={x} className="art-book" style={order(i)}>
          <rect x={x} y={124 - height} width={width} height={height} rx="3" />
          <path d={`M${x + 6} ${140 - height}h${width - 12}`} />
        </g>
      ))}
    </>
  ),
  "/tasks": TASKS.map((width, i) => (
    <g key={i} className="art-task" style={order(i)}>
      <rect className="art-box" x="82" y={24 + i * 36} width="22" height="22" rx="6" />
      <path className="art-tick" pathLength="1" d={`M87 ${35 + i * 36}l4 5 8-9`} />
      <rect className="art-line" x="118" y={31 + i * 36} width={width} height="8" rx="4" />
    </g>
  )),
  "/energy": (
    <>
      <path className="art-faint" d="M78 88L118 46L164 78L206 40L244 90M164 78L244 90" />
      {PLANTS.map(({ x, y, r }, i) => (
        <g key={x} style={order(i)}>
          <circle className="art-ring" cx={x} cy={y} r={r} />
          <circle className="art-dot" cx={x} cy={y} r={r} />
        </g>
      ))}
    </>
  ),
  "/speech": SOUND.map((height, i) => (
    <rect key={i} className="art-sound" style={order(i)} x={64 + i * 14} y={70 - height / 2} width="7" height={height} rx="3.5" />
  )),
  "/weather": (
    <>
      <g className="art-sun">
        <circle cx="232" cy="42" r="13" />
        <path d="M232 14v7M232 63v7M204 42h7M253 42h7M212 22l5 5M247 57l5 5M212 62l5-5M247 27l5-5" />
      </g>
      <path className="art-faint" d="M50 125H270" />
      <path className="art-curve art-curve-soft" pathLength="1" d="M50 112C82 112 92 84 124 90S172 116 204 104S246 88 270 94" />
      <path className="art-curve" pathLength="1" d="M50 96C78 96 88 48 118 54S160 100 190 86S238 74 270 78" />
    </>
  ),
  "/videos": (
    <>
      <rect className="art-box" x="92" y="20" width="136" height="80" rx="10" />
      <path className="art-dot" d="M149 42v36l30-18z" />
      {QUALITY.map((height, i) => (
        <rect key={i} className="art-bar" style={order(i)} x={92 + i * 20} y={126 - height} width="16" height={height} rx="2" />
      ))}
    </>
  ),
  "/messages": BUBBLES.map(({ x, width }, i) => (
    <rect key={i} className={i % 2 ? "art-dot" : "art-box"} style={order(i)} x={x} y={18 + i * 36} width={width} height="28" rx="14" />
  )),
  "/catalogue": Array.from({ length: 10 }, (_, i) => (
    <rect key={i} className={i === 3 || i === 6 ? "art-dot" : "art-box"} x={69 + (i % 5) * 38} y={26 + Math.floor(i / 5) * 48} width="30" height="40" rx="5" />
  )),
  "/workspaces": [0, 1, 2].map((i) => (
    <g key={i} className="art-task" style={order(i)}>
      <rect className="art-box" x={62 + i * 70} y="28" width="58" height="84" rx="8" />
      <circle className="art-dot" cx={91 + i * 70} cy="54" r="10" />
      <rect className="art-line" x={74 + i * 70} y="78" width="34" height="6" rx="3" />
      <rect className="art-line" x={74 + i * 70} y="92" width="22" height="6" rx="3" />
    </g>
  )),
  "/notes": (
    <>
      <rect className="art-box" x="86" y="20" width="84" height="100" rx="8" />
      {[60, 48, 56, 34].map((width, i) => (
        <rect key={i} className="art-line" x="98" y={36 + i * 20} width={width} height="7" rx="3.5" />
      ))}
      <circle className="art-box" cx="216" cy="70" r="26" />
      <path className="art-tick" pathLength="1" d="M205 71l8 9 15-18" />
    </>
  ),
  "/rendering": (
    <>
      <path className="art-faint" d="M50 125H270M50 60H270" />
      {FRAMES.map((height, i) => (
        <rect key={i} className="art-bar" style={order(i)} x={54 + i * 18} y={124 - height} width="12" height={height} rx="2" />
      ))}
    </>
  ),
  "/decisions": (
    <>
      <path className="art-faint" d="M160 112V34M124 112h72" />
      <path className="art-curve" pathLength="1" d="M92 50L160 38L228 26" />
      <circle className="art-dot" cx="92" cy="72" r="20" />
      <circle className="art-box" cx="228" cy="46" r="18" />
    </>
  ),
};

/** A small decorative drawing of what a project does. The motion is all CSS. */
export default function ProjectPreview({ href }: { href: Href }) {
  return (
    <svg className="project-art" viewBox="0 0 320 140" aria-hidden="true">
      {art[href]}
    </svg>
  );
}
