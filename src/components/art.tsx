import type { PlotState, TrashId } from "../types";

type ArtProps = { className?: string };

export function SquirrelArt({
  mood = "ok",
  sleeping = false,
  className = "h-full w-full",
}: {
  mood?: "ok" | "happy" | "cold" | "hot";
  sleeping?: boolean;
  className?: string;
}) {
  const blush = mood === "hot" ? "#ff8a65" : "#f4a89a";
  const eye = sleeping ? "sleep" : mood === "happy" ? "smile" : mood === "cold" ? "sad" : "normal";
  return (
    <svg viewBox="0 0 160 180" className={className} aria-hidden="true">
      <ellipse cx="80" cy="168" rx="42" ry="8" fill="rgba(40,60,40,0.18)" />
      <path
        d="M108 100c22-2 44-22 46-52-16 10-30 22-40 36 2 6 0 12-6 16z"
        fill="#c47a45"
      />
      <path
        d="M120 70c10-18 28-28 38-30-8 18-14 34-26 44-4-6-8-10-12-14z"
        fill="#d08a55"
      />
      <ellipse cx="80" cy="118" rx="44" ry="50" fill="#e39a5c" />
      <ellipse cx="80" cy="128" rx="26" ry="28" fill="#f6d2a8" />
      <circle cx="80" cy="62" r="38" fill="#e39a5c" />
      <path d="M42 40c-8-18 2-28 14-22 4 8 4 16 2 22z" fill="#e39a5c" />
      <path d="M118 40c8-18-2-28-14-22-4 8-4 16-2 22z" fill="#e39a5c" />
      <path d="M46 34c-2-6 2-10 6-8" fill="#f6d2a8" />
      <path d="M114 34c2-6-2-10-6-8" fill="#f6d2a8" />
      <ellipse cx="80" cy="72" rx="22" ry="18" fill="#f6d2a8" />
      <ellipse cx="80" cy="78" rx="7" ry="6" fill="#5b3a28" />
      {eye === "sleep" ? (
        <>
          <path d="M58 60q6 2 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M90 60q6 2 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : eye === "smile" ? (
        <>
          <path d="M58 58q6 8 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M90 58q6 8 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : eye === "sad" ? (
        <>
          <path d="M58 62q6-6 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M90 62q6-6 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="64" cy="60" r="5" fill="#2d2118" />
          <circle cx="96" cy="60" r="5" fill="#2d2118" />
          <circle cx="65.5" cy="58.5" r="1.6" fill="#fff" />
          <circle cx="97.5" cy="58.5" r="1.6" fill="#fff" />
        </>
      )}
      <circle cx="52" cy="72" r="6" fill={blush} opacity="0.7" />
      <circle cx="108" cy="72" r="6" fill={blush} opacity="0.7" />
      {mood === "cold" && !sleeping && (
        <>
          <path d="M34 88h18" stroke="#9ec9ff" strokeWidth="4" strokeLinecap="round" />
          <path d="M108 88h18" stroke="#9ec9ff" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {mood === "hot" && !sleeping && (
        <>
          <ellipse cx="118" cy="48" rx="5" ry="8" fill="#7ec8ff" opacity="0.9" />
          <ellipse cx="128" cy="62" rx="4" ry="7" fill="#7ec8ff" opacity="0.75" />
        </>
      )}
      <circle cx="92" cy="18" r="7" fill="#6fbf63" />
      <path d="M92 18c8-10 18-8 18 2" fill="#57a34d" />
      <ellipse cx="54" cy="150" rx="14" ry="10" fill="#c47a45" />
      <ellipse cx="106" cy="150" rx="14" ry="10" fill="#c47a45" />
    </svg>
  );
}

export function PlantArt({ plot, className = "h-full w-full" }: { plot: PlotState; className?: string }) {
  const thirsty = plot === "thirsty";
  const lush = plot === "lush";
  const leaf = thirsty ? "#9bbf7a" : lush ? "#3faf55" : "#62c46a";
  const leafDark = thirsty ? "#7a9a5c" : lush ? "#2e8b42" : "#48a855";
  return (
    <svg viewBox="0 0 100 110" className={className} aria-hidden="true">
      <ellipse cx="50" cy="92" rx="34" ry="12" fill="#5a3a1c" />
      <ellipse cx="50" cy="88" rx="28" ry="10" fill="#7a5230" />
      <path d="M50 88 V48" stroke="#6b4428" strokeWidth="5" strokeLinecap="round" />
      {lush ? (
        <>
          <ellipse cx="34" cy="44" rx="16" ry="10" fill={leaf} transform="rotate(-28 34 44)" />
          <ellipse cx="66" cy="42" rx="17" ry="11" fill={leafDark} transform="rotate(30 66 42)" />
          <ellipse cx="50" cy="30" rx="14" ry="10" fill={leaf} />
          <ellipse cx="40" cy="56" rx="12" ry="8" fill={leafDark} transform="rotate(-18 40 56)" />
          <ellipse cx="62" cy="58" rx="12" ry="8" fill={leaf} transform="rotate(20 62 58)" />
        </>
      ) : (
        <>
          <ellipse cx="38" cy="48" rx="14" ry="9" fill={leaf} transform="rotate(-32 38 48)" />
          <ellipse cx="62" cy="46" rx="14" ry="9" fill={leafDark} transform="rotate(28 62 46)" />
          <ellipse cx="50" cy="36" rx="10" ry="8" fill={leaf} />
        </>
      )}
      {!thirsty && lush && (
        <>
          <circle cx="42" cy="34" r="2.2" fill="#fff59d" opacity="0.85" />
          <circle cx="58" cy="40" r="1.8" fill="#fff59d" opacity="0.7" />
        </>
      )}
    </svg>
  );
}

export function WateringCanArt({ className = "h-full w-full" }: ArtProps) {
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <path d="M28 42h52l8 36H24z" fill="#5ec8f0" stroke="#2f8fb8" strokeWidth="3" />
      <path d="M36 42c0-14 12-24 24-24s18 6 22 14" fill="none" stroke="#2f8fb8" strokeWidth="5" strokeLinecap="round" />
      <path d="M80 50 L108 34" stroke="#2f8fb8" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="108" cy="32" rx="6" ry="4" fill="#7ad7f7" />
      <path d="M30 58h48" stroke="#fff" strokeWidth="3" opacity="0.45" />
      <circle cx="42" cy="66" r="3" fill="#fff" opacity="0.5" />
    </svg>
  );
}

export function WindowArt({ closed, className = "h-full w-full" }: { closed: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden="true">
      <rect x="12" y="10" width="76" height="96" rx="8" fill="#8d5a3a" />
      <rect x="20" y="18" width="60" height="80" rx="4" fill={closed ? "#b7e4ff" : "#7ec8f8"} />
      {!closed && <path d="M20 18h28l-8 80H20z" fill="#9fd6fb" opacity="0.85" />}
      <path d="M50 18v80M20 58h60" stroke="#8d5a3a" strokeWidth="5" />
      <rect x="42" y="54" width="16" height="8" rx="2" fill="#c48a5a" />
      {closed && <circle cx="70" cy="60" r="3" fill="#ffe08a" />}
    </svg>
  );
}

export function LampArt({ off, className = "h-full w-full" }: { off: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 80 120" className={className} aria-hidden="true">
      {!off && <ellipse cx="40" cy="48" rx="28" ry="18" fill="#ffe08a" opacity="0.55" />}
      <path d="M18 42h44l-8 28H26z" fill={off ? "#c4b59a" : "#ffd166"} stroke="#a67c52" strokeWidth="3" />
      <rect x="36" y="70" width="8" height="28" rx="2" fill="#8d5a3a" />
      <ellipse cx="40" cy="100" rx="16" ry="5" fill="#8d5a3a" />
      {!off && <circle cx="40" cy="54" r="5" fill="#fff6c8" />}
    </svg>
  );
}

export function PlateArt({ big, className = "h-full w-full" }: { big: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <ellipse cx="60" cy="68" rx={big ? 48 : 36} ry={big ? 18 : 14} fill="#e8eef3" stroke="#b7c4d0" strokeWidth="4" />
      <ellipse cx="60" cy="64" rx={big ? 38 : 28} ry={big ? 12 : 9} fill="#f7fafc" />
      <ellipse cx="48" cy="62" rx={big ? 12 : 8} ry={big ? 8 : 5} fill="#7ac77a" />
      <ellipse cx="70" cy="60" rx={big ? 10 : 6} ry={big ? 7 : 4} fill="#f07167" />
      {big && (
        <>
          <ellipse cx="58" cy="70" rx="10" ry="6" fill="#f4a261" />
          <ellipse cx="78" cy="70" rx="8" ry="5" fill="#e9c46a" />
        </>
      )}
    </svg>
  );
}

const BIN_COLORS: Record<TrashId, { body: string; lid: string }> = {
  paper: { body: "#5dade2", lid: "#3498db" },
  plastic: { body: "#f4d03f", lid: "#f1c40f" },
  apple: { body: "#58d68d", lid: "#2ecc71" },
};

export function BinArt({ id, className = "h-full w-full" }: { id: TrashId; className?: string }) {
  const color = BIN_COLORS[id];
  return (
    <svg viewBox="0 0 90 110" className={className} aria-hidden="true">
      <path d="M22 34h46l-6 62H28z" fill={color.body} stroke="#2c3e50" strokeWidth="3" />
      <rect x="18" y="24" width="54" height="14" rx="4" fill={color.lid} stroke="#2c3e50" strokeWidth="3" />
      <rect x="38" y="28" width="14" height="6" rx="2" fill="#ecf0f1" />
      {id === "paper" && (
        <g transform="translate(29 52) scale(0.45)">
          <path d="M16 10h26l10 10v34H16z" fill="#f4f6f7" stroke="#2c3e50" strokeWidth="4" />
        </g>
      )}
      {id === "plastic" && (
        <g transform="translate(29 50) scale(0.45)">
          <path d="M18 18h28l-4 38H22z" fill="#fff" stroke="#2c3e50" strokeWidth="4" />
        </g>
      )}
      {id === "apple" && (
        <g transform="translate(29 50) scale(0.45)">
          <path d="M20 28c0-10 24-10 24 0v8c0 14-6 22-12 22s-12-8-12-22z" fill="#fff" stroke="#2c3e50" strokeWidth="4" />
        </g>
      )}
    </svg>
  );
}

export function TrashArt({ id, className = "h-16 w-16" }: { id: TrashId; className?: string }) {
  if (id === "paper") {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M16 10h26l10 10v34H16z" fill="#f4f6f7" stroke="#7f8c8d" strokeWidth="3" />
        <path d="M42 10v10h10" fill="none" stroke="#7f8c8d" strokeWidth="3" />
        <path d="M24 30h20M24 38h16M24 46h18" stroke="#aab7b8" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "plastic") {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="24" y="8" width="16" height="10" rx="3" fill="#85c1e9" stroke="#2980b9" strokeWidth="3" />
        <path d="M18 18h28l-4 38H22z" fill="#5dade2" stroke="#2980b9" strokeWidth="3" />
        <path d="M26 28h12" stroke="#fff" strokeWidth="3" opacity="0.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M20 28c0-10 24-10 24 0v8c0 14-6 22-12 22s-12-8-12-22z" fill="#e74c3c" />
      <path d="M32 18c0 8-8 10-8 10" fill="none" stroke="#27ae60" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="38" cy="16" rx="8" ry="5" fill="#2ecc71" transform="rotate(20 38 16)" />
      <circle cx="28" cy="40" r="3" fill="#c0392b" />
    </svg>
  );
}

export function MedalArt({ className = "h-16 w-16" }: ArtProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <circle cx="48" cy="52" r="28" fill="#f4d03f" stroke="#d4a017" strokeWidth="4" />
      <circle cx="48" cy="52" r="20" fill="#f9e79f" stroke="#d4a017" strokeWidth="3" />
      <path d="M48 38c8 6 12 12 12 18s-4 10-12 10-12-4-12-10 4-12 12-18z" fill="#5dade2" />
      <path d="M28 18h16l4 18H32z" fill="#e74c3c" />
      <path d="M52 18h16l-4 18H48z" fill="#3498db" />
    </svg>
  );
}

export function SolarPanelArt({ className = "h-full w-full", charge = 0 }: ArtProps & { charge?: number }) {
  const lit = Math.min(3, charge);
  return (
    <svg viewBox="0 0 100 90" className={className} aria-hidden="true">
      <circle cx="78" cy="18" r="12" fill="#ffd166" />
      <path d="M78 4v4M78 28v4M64 18h4M88 18h4M68 8l3 3M85 25l3 3M68 28l3-3M85 8l3-3" stroke="#f0b429" strokeWidth="2" strokeLinecap="round" />
      <rect x="14" y="34" width="58" height="40" rx="6" fill="#1f4e79" stroke="#2c3e50" strokeWidth="3" />
      <path d="M14 48h58M14 60h58M33 34v40M52 34v40" stroke="#5dade2" strokeWidth="2" opacity="0.85" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={24 + i * 18} cy="78" r="4" fill={i < lit ? "#ffe066" : "#bdc3c7"} />
      ))}
    </svg>
  );
}
