interface SkillComparisonBarProps {
  currentLevel: number;
  targetLevel: number;
  maxLevel?: number;
  showLabels?: boolean;
  heightClass?: string;
}

export function SkillComparisonBar({
  currentLevel,
  targetLevel,
  maxLevel = 4,
  showLabels = true,
  heightClass = "h-2.5",
}: SkillComparisonBarProps) {
  const currentPct = Math.max(0, Math.min(100, (currentLevel / maxLevel) * 100));
  const targetPct = Math.max(0, Math.min(100, (targetLevel / maxLevel) * 100));
  const achieved = currentLevel >= targetLevel;

  return (
    <div className="w-full space-y-1">
      <div
        className={`relative w-full overflow-hidden rounded-full bg-[var(--sg-surface-muted)] ${heightClass}`}
        role="img"
        aria-label={`Current level ${currentLevel} of ${maxLevel}, industry target ${targetLevel} of ${maxLevel}`}
      >
        {/* Target range band */}
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[#8657E8]/18 dark:bg-[#8657E8]/28 transition-all duration-300"
          style={{ width: `${targetPct}%` }}
        />

        {/* Current proficiency bar */}
        <div
          className="relative h-full rounded-full transition-all duration-300"
          style={{
            width: currentPct > 0 ? `${Math.max(currentPct, 4)}%` : "0%",
            backgroundColor: achieved ? "var(--sg-teal)" : "var(--sg-primary)",
          }}
        />

        {/* Required Target Marker */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-0.5 bg-[#8657E8]"
          style={{ left: `calc(${Math.min(targetPct, 99)}% - 1px)` }}
        />
      </div>

      {showLabels ? (
        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--sg-text-muted)]">
          <span>
            Current:{" "}
            <strong className={achieved ? "text-[var(--sg-teal)]" : "text-[var(--sg-primary)]"}>
              {currentLevel}/{maxLevel}
            </strong>
          </span>
          <span>
            Required: <strong className="text-[var(--sg-violet)]">{targetLevel}/{maxLevel}</strong>
          </span>
        </div>
      ) : null}
    </div>
  );
}
