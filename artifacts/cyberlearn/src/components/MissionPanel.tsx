import { useMemo } from "react";
import type { Mission } from "../data/missions";
import type { CompletedObjective } from "../hooks/useGameState";

interface ObjectiveWithStatus {
  id: string;
  description: string;
  hint: string;
  completed: boolean;
}

interface MissionPanelProps {
  activeMission: Mission | null;
  objectives: ObjectiveWithStatus[];
  xpGained: number | null;
  isMissionComplete: boolean;
  onShowHint: (hint: string) => void;
  activeHint: string | null;
  onDismissHint: () => void;
}

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: "#00ff41",
  easy: "#00ffff",
  medium: "#ffb86c",
  hard: "#ff5555",
};

const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: "● BEGINNER",
  easy: "●● EASY",
  medium: "●●● MEDIUM",
  hard: "●●●● HARD",
};

export default function MissionPanel({
  activeMission,
  objectives,
  xpGained,
  isMissionComplete,
  onShowHint,
  activeHint,
  onDismissHint,
}: MissionPanelProps) {
  const completedCount = objectives.filter((o) => o.completed).length;
  const totalCount = objectives.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  if (!activeMission) {
    return (
      <div className="flex items-center justify-center h-full text-[#8b949e] text-sm">
        No mission selected
      </div>
    );
  }

  const diffColor = DIFFICULTY_COLORS[activeMission.difficulty] || "#8b949e";
  const diffLabel = DIFFICULTY_LABELS[activeMission.difficulty] || "UNKNOWN";

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Mission Header */}
      <div className={`p-4 border-b border-[#21262d] ${isMissionComplete ? "bg-[#0d2118]" : "bg-[#0d1117]"}`}>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-mono mb-1" style={{ color: diffColor }}>
              {diffLabel}
            </div>
            <h2 className="text-[#e6edf3] font-bold text-sm leading-tight">
              {activeMission.title}
            </h2>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-[10px] text-[#8b949e] mb-1">REWARD</div>
            <div className="text-[#00ff41] font-bold text-sm">+{activeMission.xp} XP</div>
          </div>
        </div>

        {/* Story */}
        <p className="text-[#8b949e] text-xs leading-relaxed italic border-l-2 border-[#30363d] pl-2">
          {activeMission.story}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mt-2">
          {activeMission.tags.map((tag) => (
            <span key={tag} className="command-tag">{tag}</span>
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-4 py-3 border-b border-[#21262d] bg-[#161b22]">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[#8b949e] font-mono">OBJECTIVES</span>
          <span className="text-xs font-mono" style={{ color: isMissionComplete ? "#00ff41" : "#8b949e" }}>
            {completedCount}/{totalCount}
          </span>
        </div>
        <div className="h-1.5 bg-[#21262d] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${progressPct}%`,
              background: isMissionComplete
                ? "linear-gradient(90deg, #00ff41, #00ffff)"
                : "linear-gradient(90deg, #00ff4188, #00ffff88)",
              boxShadow: isMissionComplete ? "0 0 8px #00ff41" : "none",
            }}
          />
        </div>

        {/* XP gained notification */}
        {xpGained !== null && (
          <div className="mt-2 text-center text-sm font-bold text-[#00ff41] xp-float">
            🎉 +{xpGained} XP — Mission Complete!
          </div>
        )}

        {isMissionComplete && !xpGained && (
          <div className="mt-2 text-center text-xs text-[#00ff41] font-mono">
            ✓ MISSION COMPLETE — XP AWARDED
          </div>
        )}
      </div>

      {/* Objectives Checklist */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {objectives.map((obj, i) => (
          <div
            key={obj.id}
            className={`rounded-lg p-3 border transition-all duration-300 ${
              obj.completed
                ? "bg-[#0d2118] border-[#00ff4133]"
                : "bg-[#161b22] border-[#21262d]"
            }`}
          >
            <div className="flex items-start gap-2">
              {/* Status icon */}
              <div className="shrink-0 mt-0.5">
                {obj.completed ? (
                  <div className="w-5 h-5 rounded-full bg-[#00ff41] flex items-center justify-center">
                    <span className="text-[#0d1117] text-xs font-bold">✓</span>
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-[#30363d] flex items-center justify-center">
                    <span className="text-[#8b949e] text-[10px]">{i + 1}</span>
                  </div>
                )}
              </div>

              {/* Objective text */}
              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs leading-relaxed ${
                    obj.completed
                      ? "text-[#8b949e] line-through"
                      : "text-[#c9d1d9]"
                  }`}
                >
                  {obj.description}
                </p>

                {/* Hint button */}
                {!obj.completed && (
                  <button
                    onClick={() => onShowHint(obj.hint)}
                    className="mt-1 text-[10px] text-[#00ffff88] hover:text-[#00ffff] transition-colors font-mono"
                  >
                    💡 show hint
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Hint Box */}
      {activeHint && (
        <div className="m-3 hint-box rounded p-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] text-[#00ffff] font-mono font-bold mb-1">💡 HINT</div>
              <div className="text-xs text-[#c9d1d9] font-mono">{activeHint}</div>
            </div>
            <button
              onClick={onDismissHint}
              className="text-[#8b949e] hover:text-[#ff5555] text-xs shrink-0"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Important rule reminder */}
      {!isMissionComplete && completedCount < totalCount && (
        <div className="mx-3 mb-3 px-3 py-2 bg-[#1a1208] border border-[#ffb86c33] rounded text-[10px] text-[#ffb86c] font-mono">
          ⚡ Complete ALL objectives to earn XP — no partial credit
        </div>
      )}
    </div>
  );
}
