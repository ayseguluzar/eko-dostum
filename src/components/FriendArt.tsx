import { PET_COLORS } from "../lib/palette";
import type { PetColor, PetSpecies } from "../types";

type Mood = "ok" | "happy" | "cold" | "hot";

type Props = {
  species: PetSpecies;
  color: PetColor;
  mood?: Mood;
  sleeping?: boolean;
  className?: string;
};

function Eyes({
  mood,
  sleeping,
}: {
  mood: Mood;
  sleeping: boolean;
}) {
  const eye = sleeping ? "sleep" : mood === "happy" ? "smile" : mood === "cold" ? "sad" : "normal";
  if (eye === "sleep") {
    return (
      <>
        <path d="M58 60q6 2 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M90 60q6 2 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </>
    );
  }
  if (eye === "smile") {
    return (
      <>
        <path d="M58 58q6 8 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M90 58q6 8 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </>
    );
  }
  if (eye === "sad") {
    return (
      <>
        <path d="M58 62q6-6 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M90 62q6-6 12 0" stroke="#3b2a20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </>
    );
  }
  return (
    <>
      <circle cx="64" cy="60" r="5" fill="#2d2118" />
      <circle cx="96" cy="60" r="5" fill="#2d2118" />
      <circle cx="65.5" cy="58.5" r="1.6" fill="#fff" />
      <circle cx="97.5" cy="58.5" r="1.6" fill="#fff" />
    </>
  );
}

export function FriendArt({
  species,
  color,
  mood = "ok",
  sleeping = false,
  className = "h-full w-full",
}: Props) {
  const palette = PET_COLORS[color];
  const blush = mood === "hot" ? "#ff8a65" : "#f4a89a";
  const { fur, furDark, belly, accent } = palette;

  if (species === "bunny") {
    // Kulaklar viewBox içinde kalsın diye kısa ve gövdeye yakın çizildi
    return (
      <svg viewBox="0 0 160 180" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <ellipse cx="80" cy="170" rx="40" ry="7" fill="rgba(40,60,40,0.18)" />
        <ellipse cx="52" cy="42" rx="11" ry="26" fill={fur} />
        <ellipse cx="108" cy="42" rx="11" ry="26" fill={fur} />
        <ellipse cx="52" cy="42" rx="5" ry="16" fill={belly} />
        <ellipse cx="108" cy="42" rx="5" ry="16" fill={belly} />
        <ellipse cx="80" cy="122" rx="42" ry="44" fill={fur} />
        <ellipse cx="80" cy="130" rx="24" ry="26" fill={belly} />
        <circle cx="80" cy="72" r="34" fill={fur} />
        <ellipse cx="80" cy="80" rx="18" ry="14" fill={belly} />
        <ellipse cx="80" cy="86" rx="5" ry="4" fill="#5b3a28" />
        <g transform="translate(0 8)">
          <Eyes mood={mood} sleeping={sleeping} />
          <circle cx="56" cy="72" r="5" fill={blush} opacity="0.7" />
          <circle cx="104" cy="72" r="5" fill={blush} opacity="0.7" />
        </g>
        <circle cx="98" cy="36" r="6" fill={accent} />
        <ellipse cx="56" cy="152" rx="12" ry="9" fill={furDark} />
        <ellipse cx="104" cy="152" rx="12" ry="9" fill={furDark} />
      </svg>
    );
  }

  if (species === "bird") {
    return (
      <svg viewBox="0 0 160 180" className={className} aria-hidden="true">
        <ellipse cx="80" cy="168" rx="36" ry="8" fill="rgba(40,60,40,0.18)" />
        <ellipse cx="80" cy="110" rx="48" ry="42" fill={fur} />
        <ellipse cx="80" cy="118" rx="28" ry="26" fill={belly} />
        <circle cx="80" cy="62" r="36" fill={fur} />
        <path d="M28 100c-8 4-18 18-10 28 14-4 24-12 28-22z" fill={furDark} />
        <path d="M132 100c8 4 18 18 10 28-14-4-24-12-28-22z" fill={furDark} />
        <path d="M72 78 L80 92 L88 78 Z" fill="#ff9800" />
        <Eyes mood={mood} sleeping={sleeping} />
        <circle cx="52" cy="70" r="5" fill={blush} opacity="0.7" />
        <circle cx="108" cy="70" r="5" fill={blush} opacity="0.7" />
        <circle cx="100" cy="28" r="7" fill={accent} />
        <ellipse cx="62" cy="148" rx="10" ry="8" fill="#ff9800" />
        <ellipse cx="98" cy="148" rx="10" ry="8" fill="#ff9800" />
      </svg>
    );
  }

  if (species === "fox") {
    return (
      <svg viewBox="0 0 160 180" className={className} aria-hidden="true">
        <ellipse cx="80" cy="168" rx="42" ry="8" fill="rgba(40,60,40,0.18)" />
        <path d="M118 108c24-4 40-30 36-54-14 12-28 22-40 30 4 8 6 16 4 24z" fill={furDark} />
        <ellipse cx="80" cy="120" rx="44" ry="48" fill={fur} />
        <ellipse cx="80" cy="130" rx="24" ry="26" fill={belly} />
        <circle cx="80" cy="64" r="38" fill={fur} />
        <path d="M42 34 L55 58 L36 56 Z" fill={fur} />
        <path d="M118 34 L105 58 L124 56 Z" fill={fur} />
        <path d="M46 40 L52 54 L40 52 Z" fill={belly} />
        <path d="M114 40 L108 54 L120 52 Z" fill={belly} />
        <ellipse cx="80" cy="74" rx="20" ry="16" fill={belly} />
        <ellipse cx="80" cy="80" rx="6" ry="5" fill="#5b3a28" />
        <Eyes mood={mood} sleeping={sleeping} />
        <circle cx="52" cy="72" r="6" fill={blush} opacity="0.7" />
        <circle cx="108" cy="72" r="6" fill={blush} opacity="0.7" />
        <circle cx="92" cy="22" r="7" fill={accent} />
        <ellipse cx="54" cy="150" rx="14" ry="10" fill={furDark} />
        <ellipse cx="106" cy="150" rx="14" ry="10" fill={furDark} />
      </svg>
    );
  }

  // squirrel (default)
  return (
    <svg viewBox="0 0 160 180" className={className} aria-hidden="true">
      <ellipse cx="80" cy="168" rx="42" ry="8" fill="rgba(40,60,40,0.18)" />
      <path d="M108 100c22-2 44-22 46-52-16 10-30 22-40 36 2 6 0 12-6 16z" fill={furDark} />
      <path d="M120 70c10-18 28-28 38-30-8 18-14 34-26 44-4-6-8-10-12-14z" fill={fur} />
      <ellipse cx="80" cy="118" rx="44" ry="50" fill={fur} />
      <ellipse cx="80" cy="128" rx="26" ry="28" fill={belly} />
      <circle cx="80" cy="62" r="38" fill={fur} />
      <path d="M42 40c-8-18 2-28 14-22 4 8 4 16 2 22z" fill={fur} />
      <path d="M118 40c8-18-2-28-14-22-4 8-4 16-2 22z" fill={fur} />
      <path d="M46 34c-2-6 2-10 6-8" fill={belly} />
      <path d="M114 34c2-6-2-10-6-8" fill={belly} />
      <ellipse cx="80" cy="72" rx="22" ry="18" fill={belly} />
      <ellipse cx="80" cy="78" rx="7" ry="6" fill="#5b3a28" />
      <Eyes mood={mood} sleeping={sleeping} />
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
      <circle cx="92" cy="18" r="7" fill={accent} />
      <path d="M92 18c8-10 18-8 18 2" fill={accent} opacity="0.85" />
      <ellipse cx="54" cy="150" rx="14" ry="10" fill={furDark} />
      <ellipse cx="106" cy="150" rx="14" ry="10" fill={furDark} />
    </svg>
  );
}
