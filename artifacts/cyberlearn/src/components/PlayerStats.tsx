interface PlayerStatsProps {
  xp: number;
  rank: { name: string; color: string; icon: string };
  nextRank: { name: string; minXP: number } | null;
  xpProgress: number;
  skills: Record<string, number>;
  completedMissions: number;
  totalMissions: number;
}

export default function PlayerStats({
  xp,
  rank,
  nextRank,
  xpProgress,
  skills,
  completedMissions,
  totalMissions,
}: PlayerStatsProps) {
  return (
    <div className="bg-[#0d1117] border-b border-[#21262d] p-3">
      {/* Rank + XP */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{rank.icon}</span>
          <div>
            <div className="text-[11px] font-mono font-bold" style={{ color: rank.color }}>
              {rank.name.toUpperCase()}
            </div>
            <div className="text-[10px] text-[#8b949e] font-mono">
              {completedMissions}/{totalMissions} missions
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-bold text-[#00ff41] font-mono">{xp} XP</div>
          {nextRank && (
            <div className="text-[10px] text-[#8b949e] font-mono">
              {nextRank.minXP - xp} to next rank
            </div>
          )}
        </div>
      </div>

      {/* XP Progress bar */}
      <div className="mb-3">
        <div className="h-1.5 bg-[#21262d] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${xpProgress}%`,
              background: `linear-gradient(90deg, ${rank.color}, #00ffff)`,
              boxShadow: `0 0 6px ${rank.color}`,
            }}
          />
        </div>
      </div>

      {/* Skills */}
      <div className="space-y-1.5">
        {Object.entries(skills).map(([skill, value]) => (
          <div key={skill} className="flex items-center gap-2">
            <div className="text-[10px] text-[#8b949e] font-mono w-24 shrink-0 truncate">{skill}</div>
            <div className="flex-1 h-1 bg-[#21262d] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${value}%`,
                  background: value > 60 ? "linear-gradient(90deg, #00ff41, #00ffff)" : "linear-gradient(90deg, #00ff4188, #00ffff88)",
                }}
              />
            </div>
            <div className="text-[10px] text-[#8b949e] font-mono w-6 text-right">{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
