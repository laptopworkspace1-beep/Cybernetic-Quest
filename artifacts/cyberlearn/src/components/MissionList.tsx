import type { Mission, Tab } from "../data/missions";

interface MissionListProps {
  missions: Mission[];
  activeMissionId: string;
  completedMissions: string[];
  isMissionUnlocked: (m: Mission, completed: string[]) => boolean;
  onSelect: (id: string) => void;
  completedObjectives: { missionId: string; objectiveId: string }[];
}

const DIFF_COLORS: Record<string, string> = {
  beginner: "#00ff41",
  easy: "#00ffff",
  medium: "#ffb86c",
  hard: "#ff5555",
};

export default function MissionList({
  missions,
  activeMissionId,
  completedMissions,
  isMissionUnlocked,
  onSelect,
  completedObjectives,
}: MissionListProps) {
  return (
    <div className="flex flex-col gap-1.5 p-2">
      {missions.map((m) => {
        const unlocked = isMissionUnlocked(m, completedMissions);
        const isComplete = completedMissions.includes(m.id);
        const isActive = activeMissionId === m.id;

        const missionObjectivesDone = completedObjectives.filter(
          (co) => co.missionId === m.id
        ).length;
        const totalObjectives = m.objectives.length;

        return (
          <button
            key={m.id}
            onClick={() => unlocked && onSelect(m.id)}
            disabled={!unlocked}
            className={`w-full text-left rounded-lg p-3 transition-all duration-200 border ${
              !unlocked
                ? "opacity-40 cursor-not-allowed bg-[#0d1117] border-[#21262d]"
                : isActive
                ? "mission-card active cursor-pointer"
                : "mission-card cursor-pointer"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                {/* Status dot + title */}
                <div className="flex items-center gap-1.5 mb-1">
                  {isComplete ? (
                    <span className="text-[#00ff41] text-xs">✓</span>
                  ) : !unlocked ? (
                    <span className="text-[#8b949e] text-xs">🔒</span>
                  ) : (
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: DIFF_COLORS[m.difficulty] || "#8b949e" }}
                    />
                  )}
                  <span
                    className={`text-xs font-mono leading-tight ${
                      isActive ? "text-[#e6edf3]" : isComplete ? "text-[#8b949e]" : "text-[#c9d1d9]"
                    }`}
                  >
                    {m.title}
                  </span>
                </div>

                {/* Objectives mini-bar */}
                {unlocked && !isComplete && (
                  <div className="flex items-center gap-1 ml-3">
                    <div className="flex gap-0.5">
                      {m.objectives.map((_, i) => (
                        <div
                          key={i}
                          className="w-2 h-1 rounded-full"
                          style={{
                            background:
                              i < missionObjectivesDone ? "#00ff41" : "#21262d",
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-[9px] text-[#8b949e] font-mono">
                      {missionObjectivesDone}/{totalObjectives}
                    </span>
                  </div>
                )}
              </div>

              {/* XP badge */}
              <div className="shrink-0 text-[10px] font-mono text-[#00ff4188]">
                +{m.xp}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
