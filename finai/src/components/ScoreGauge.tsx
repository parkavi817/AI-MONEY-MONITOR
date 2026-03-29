interface ScoreGaugeProps {
  score: number;
  maxScore?: number;
  label: string;
  size?: "sm" | "lg";
}

export default function ScoreGauge({ score, maxScore = 100, label, size = "lg" }: ScoreGaugeProps) {
  const pct = Math.min(score / maxScore, 1);
  const r = size === "lg" ? 80 : 50;
  const stroke = size === "lg" ? 12 : 8;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - pct * 0.75);
  const dim = (r + stroke) * 2;
  const center = r + stroke;

  const color =
    pct >= 0.75 ? "hsl(var(--success))" : pct >= 0.5 ? "hsl(var(--warning))" : "hsl(var(--destructive))";

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`} className="-rotate-[135deg]">
          <circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke="hsl(var(--muted))"
            strokeWidth={stroke}
            strokeDasharray={`${circ * 0.75} ${circ * 0.25}`}
            strokeLinecap="round"
          />
          <circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        {/* Centered text overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className={`font-serif leading-none ${size === "lg" ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"} text-foreground`}>
            {score}
          </p>
          <p className={`text-muted-foreground leading-tight ${size === "lg" ? "mt-2 text-[11px] sm:text-xs" : "mt-1 text-[9px] sm:text-[10px]"}`}>
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}
