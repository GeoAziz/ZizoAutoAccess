export function Logo() {
  return (
    <div className="relative h-24 w-24 animate-pulse-glow">
      <div className="absolute inset-0 rounded-full bg-accent/20 blur-2xl"></div>
      <svg
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-full w-full"
      >
        <defs>
          <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--accent))" />
            <stop offset="100%" stopColor="hsl(var(--primary))" />
          </linearGradient>
        </defs>
        <path
          d="M20 25 L80 25 L20 75 L80 75"
          stroke="url(#logo-gradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="hsl(var(--foreground) / 0.5)"
          strokeWidth="2"
          fill="none"
        />
      </svg>
    </div>
  );
}
