function Butterfly({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" className={className} aria-hidden="true">
      <ellipse cx="14" cy="16" rx="12" ry="8" fill="#ff9eb5" />
      <ellipse cx="34" cy="16" rx="12" ry="8" fill="#ffe066" />
      <ellipse cx="16" cy="16" rx="6" ry="4" fill="#ffd6e0" />
      <ellipse cx="32" cy="16" rx="6" ry="4" fill="#fff3bf" />
      <rect x="22" y="10" width="4" height="14" rx="2" fill="#6b5344" />
    </svg>
  );
}

function Flower({ className, petal }: { className?: string; petal: string }) {
  return (
    <svg viewBox="0 0 40 48" className={className} aria-hidden="true">
      <path d="M20 48 V24" stroke="#3f9d55" strokeWidth="3" />
      <circle cx="20" cy="16" r="5" fill="#ffe066" />
      <circle cx="20" cy="8" r="5" fill={petal} />
      <circle cx="12" cy="16" r="5" fill={petal} />
      <circle cx="28" cy="16" r="5" fill={petal} />
      <circle cx="20" cy="24" r="5" fill={petal} />
    </svg>
  );
}

export function ClimateBubble({ health }: { health: number }) {
  // Keep bubble inside the circular frame — never overflow the shell.
  const scale = 0.88 + (health / 100) * 0.1;
  const tier = health >= 82 ? "bubble-rainbow" : health >= 42 ? "bubble-fresh" : "bubble-grey";
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
      <div className={`bubble-shell ${tier}`} style={{ transform: `scale(${scale})` }} />
      {health >= 58 && (
        <>
          <Flower className="absolute bottom-1 left-2 h-7 w-6" petal="#ff9eb5" />
          <Flower className="absolute right-1 bottom-1 h-8 w-7" petal="#74c0fc" />
          <Flower className="absolute bottom-2 left-1/3 h-6 w-5" petal="#ffd43b" />
        </>
      )}
      {health >= 82 && (
        <>
          <Butterfly className="animate-flutter absolute top-2 left-1 h-6 w-9" />
          <Butterfly className="animate-flutter absolute top-8 right-1 h-5 w-8 [animation-delay:.6s]" />
        </>
      )}
    </div>
  );
}
