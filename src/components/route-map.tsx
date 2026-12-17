"use client";
import { Icon, type IconName } from "@/components/icons";
import { cn } from "@/lib/utils";

export type NodeState = "done" | "current" | "ready" | "locked";

export interface MapNode {
  id: number; // 1..n = levels of the phase, n+1 = summit
  summit?: boolean;
  label: string;
  icon: IconName;
  state: NodeState;
  stars: number; // 0..3
  /** position on the map, percent of width/height */
  x: number;
  y: number;
}

/** Smooth path through the points (Catmull-Rom → cubic Béziers), in the 0–100 viewBox. */
function smoothPath(pts: { x: number; y: number }[]): string {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`;
  }
  return d;
}

const TRACK = [
  { x: 17, y: 82 },
  { x: 40, y: 74 },
  { x: 66, y: 65 },
  { x: 27, y: 49 },
  { x: 52, y: 35 },
  { x: 67, y: 15 },
] as const;

/** Evenly spaced positions along the winding track for any number of nodes (levels + summit). */
export function layoutNodes(count: number): { x: number; y: number }[] {
  if (count <= 1) return [{ ...TRACK[TRACK.length - 1] }];
  return Array.from({ length: count }, (_, i) => {
    const t = (i / (count - 1)) * (TRACK.length - 1);
    const a = Math.floor(t);
    const b = Math.min(a + 1, TRACK.length - 1);
    const f = t - a;
    return { x: TRACK[a].x + (TRACK[b].x - TRACK[a].x) * f, y: TRACK[a].y + (TRACK[b].y - TRACK[a].y) * f };
  });
}

function Scene({ route }: { route: string }) {
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7f3df" />
          <stop offset="0.55" stopColor="#e9edcf" />
          <stop offset="1" stopColor="#d7e2b4" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6cf" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff6cf" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="url(#sky)" />
      <ellipse cx="82" cy="20" rx="20" ry="26" fill="url(#sun)" />
      <path d="M0 62 C12 48 22 52 32 44 C44 34 52 46 64 38 C78 29 88 40 100 34 L100 100 L0 100Z" fill="#c8d3a1" />
      <path d="M0 74 C14 62 24 66 38 58 C52 50 60 58 74 50 C86 44 94 50 100 46 L100 100 L0 100Z" fill="#a8bd76" />
      <path d="M28 100 C40 62 54 30 66 12 C78 30 92 62 100 100Z" fill="#8fa95a" />
      <path d="M0 100 L0 80 C16 72 30 88 52 82 C72 76 88 70 100 74 L100 100Z" fill="#6f8f3f" />
      <g fill="#4f6d2c" opacity="0.55">
        <ellipse cx="8" cy="76" rx="2.2" ry="4" />
        <ellipse cx="12.5" cy="78" rx="1.8" ry="3.2" />
        <ellipse cx="90" cy="64" rx="2.2" ry="4" />
        <ellipse cx="94" cy="67" rx="1.8" ry="3.2" />
        <ellipse cx="44" cy="42" rx="1.6" ry="3" />
      </g>
      <path d={route} fill="none" stroke="#b79b6a" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity="0.55" />
      <path d={route} fill="none" stroke="#f4ead0" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d={route} fill="none" stroke="#c9b583" strokeWidth="2" strokeDasharray="1 14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Pin() {
  return (
    <svg viewBox="0 0 24 32" className="h-7 w-5 drop-shadow" aria-hidden>
      <path d="M12 1C6.5 1 2 5.4 2 10.8 2 18 12 31 12 31s10-13 10-20.2C22 5.4 17.5 1 12 1z" fill="#3f5a24" stroke="#fff" strokeWidth="1.6" />
      <circle cx="12" cy="11" r="4" fill="#fff" />
    </svg>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <span className="flex justify-center text-[11px] leading-none sm:text-sm" aria-hidden>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= n ? "text-warn" : "text-line-strong"}>
          ★
        </span>
      ))}
    </span>
  );
}

export function RouteMap({ nodes, selected, onSelect }: { nodes: MapNode[]; selected: number; onSelect: (id: number) => void }) {
  const route = smoothPath(nodes.map((n) => ({ x: n.x, y: n.y + 1 })));
  const summit = nodes[nodes.length - 1];
  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-line shadow-sm sm:aspect-[16/11]">
      <Scene route={route} />

      {/* summit flag */}
      <svg className="pointer-events-none absolute h-16 w-12 -translate-x-1/2 sm:h-20 sm:w-14" style={{ left: `${summit.x}%`, top: `${summit.y - 17}%` }} viewBox="0 0 40 56" aria-hidden>
        <line x1="6" y1="2" x2="6" y2="54" stroke="#4a3f2a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M7 4h26l-6 8 6 8H7z" fill="#3f5a24" />
        <circle cx="19" cy="12" r="3" fill="#f6f5ee" />
      </svg>

      {nodes.map((n) => {
        const isSel = n.id === selected;
        const locked = n.state === "locked";
        return (
          <button
            key={n.id}
            type="button"
            onClick={() => onSelect(n.id)}
            aria-pressed={isSel}
            aria-label={`${n.label}${locked ? " (נעול)" : n.state === "done" ? " (הושלם)" : ""}`}
            className="group absolute -translate-x-1/2 -translate-y-1/2 outline-none"
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            {n.state === "current" && (
              <span className="absolute -top-8 start-1/2 -translate-x-1/2 sm:-top-9">
                <Pin />
              </span>
            )}
            <span
              className={cn(
                "relative mx-auto grid size-11 place-items-center rounded-full border-2 bg-[#f4ead0] shadow-md transition sm:size-14",
                locked ? "border-[#c3c9ac] text-faint" : "border-accent text-accent",
                n.state === "done" && "border-ok bg-ok text-bg",
                isSel && "scale-110 ring-4 ring-warn/60 shadow-[0_0_24px_6px_rgb(240_200_80/0.55)]",
                "group-focus-visible:ring-4 group-focus-visible:ring-accent/60",
              )}
            >
              <Icon name={n.state === "done" ? "check" : locked ? "lock" : n.icon} className="size-5 sm:size-6" />
            </span>
            <span
              className={cn(
                "mt-1 block max-w-[5.8rem] rounded-xl bg-[#f4ead0]/95 px-2 py-1 text-center text-[10px] font-semibold leading-tight text-ink shadow sm:max-w-[9rem] sm:text-sm",
                locked && "text-muted",
              )}
            >
              {!n.summit ? `${n.id}. ` : ""}
              {n.label}
              {!n.summit && <Stars n={n.stars} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
