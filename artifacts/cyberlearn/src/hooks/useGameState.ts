import { useState, useCallback } from "react";
import { MISSIONS, getRank, getNextRank, type Mission, type Tab } from "../data/missions";

export interface CompletedObjective {
  missionId: string;
  objectiveId: string;
}

export interface JournalEntry {
  id: string;
  command: string;
  explanation: string;
  timestamp: Date;
  missionId?: string;
}

export interface GameState {
  xp: number;
  completedMissions: string[];
  completedObjectives: CompletedObjective[];
  activeMissionId: string;
  activeTab: Tab;
  commandJournal: JournalEntry[];
  skills: Record<string, number>;
  xpGained: number | null;
  lastUnlockedMission: string | null;
}

const INITIAL_SKILLS: Record<string, number> = {
  "Linux Basics": 0,
  "Networking": 0,
  "Enumeration": 0,
  "Exploitation": 0,
  "Post-Exploit": 0,
};

let journalId = 0;

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>({
    xp: 0,
    completedMissions: [],
    completedObjectives: [],
    activeMissionId: MISSIONS[0].id,
    activeTab: "Basics",
    commandJournal: [],
    skills: INITIAL_SKILLS,
    xpGained: null,
    lastUnlockedMission: null,
  });

  const setActiveTab = useCallback((tab: Tab) => {
    setGameState((prev) => ({ ...prev, activeTab: tab }));
  }, []);

  const setActiveMission = useCallback((missionId: string) => {
    setGameState((prev) => ({ ...prev, activeMissionId: missionId }));
  }, []);

  const isMissionUnlocked = useCallback(
    (mission: Mission, completedMissions: string[]) => {
      if (!mission.unlockAfter || mission.unlockAfter.length === 0) return true;
      return mission.unlockAfter.every((dep) => completedMissions.includes(dep));
    },
    []
  );

  // Strict validation: no auto-complete, each objective checked independently,
  // XP only granted once ALL objectives are completed.
  const checkObjectiveProgress = useCallback(
    (
      cmd: string,
      args: string[],
      output: string,
      terminalState: {
        currentPath: string;
        commandHistory: string[];
        filesRead: string[];
        commandsRun: string[];
      }
    ) => {
      setGameState((prev) => {
        const activeMission = MISSIONS.find((m) => m.id === prev.activeMissionId);
        if (!activeMission) return prev;

        const alreadyCompletedIds = prev.completedObjectives
          .filter((co) => co.missionId === activeMission.id)
          .map((co) => co.objectiveId);

        // Find newly validated objectives (strict: must NOT already be completed)
        const newlyCompleted: string[] = [];
        for (const obj of activeMission.objectives) {
          if (alreadyCompletedIds.includes(obj.id)) continue;
          const valid = obj.validator(cmd, args, output, {
            currentPath: terminalState.currentPath,
            commandHistory: terminalState.commandHistory,
            filesRead: terminalState.filesRead,
            commandsRun: terminalState.commandsRun,
            lastOutput: output,
          });
          if (valid) newlyCompleted.push(obj.id);
        }

        if (newlyCompleted.length === 0) return prev;

        const updatedObjectives = [
          ...prev.completedObjectives,
          ...newlyCompleted.map((id) => ({ missionId: activeMission.id, objectiveId: id })),
        ];

        const totalObjectives = activeMission.objectives.length;
        const doneCount = updatedObjectives.filter((co) => co.missionId === activeMission.id).length;
        const allDone = doneCount >= totalObjectives;
        const alreadyCompleted = prev.completedMissions.includes(activeMission.id);

        // Only award XP if ALL objectives complete AND mission not already rewarded
        let newXP = prev.xp;
        let xpGained: number | null = null;
        let newCompletedMissions = [...prev.completedMissions];
        let newSkills = { ...prev.skills };
        let lastUnlockedMission: string | null = prev.lastUnlockedMission;

        if (allDone && !alreadyCompleted) {
          xpGained = activeMission.xp;
          newXP = prev.xp + activeMission.xp;
          newCompletedMissions.push(activeMission.id);

          // Skill XP by tab
          const skillMap: Record<string, string> = {
            Basics: "Linux Basics",
            Recon: "Networking",
            Enum: "Enumeration",
            Exploit: "Exploitation",
            "Post-Exploit": "Post-Exploit",
            Labs: "Exploitation",
          };
          const skill = skillMap[activeMission.tab];
          if (skill) {
            newSkills[skill] = Math.min(100, (newSkills[skill] || 0) + 18);
          }

          // Check if any missions just got unlocked
          const nextMission = MISSIONS.find(
            (m) =>
              m.unlockAfter?.includes(activeMission.id) &&
              !newCompletedMissions.includes(m.id)
          );
          if (nextMission) lastUnlockedMission = nextMission.id;
        }

        return {
          ...prev,
          completedObjectives: updatedObjectives,
          completedMissions: newCompletedMissions,
          xp: newXP,
          skills: newSkills,
          xpGained,
          lastUnlockedMission,
        };
      });

      // Clear xpGained after animation
      setTimeout(() => {
        setGameState((prev) => ({ ...prev, xpGained: null, lastUnlockedMission: null }));
      }, 2500);
    },
    []
  );

  const addJournalEntry = useCallback((entry: Omit<JournalEntry, "id" | "timestamp">) => {
    setGameState((prev) => ({
      ...prev,
      commandJournal: [
        ...prev.commandJournal.slice(-49),
        { ...entry, id: `j-${++journalId}`, timestamp: new Date() },
      ],
    }));
  }, []);

  const getObjectivesForMission = useCallback(
    (missionId: string, completedObjectives: CompletedObjective[]) => {
      const mission = MISSIONS.find((m) => m.id === missionId);
      if (!mission) return [];
      return mission.objectives.map((obj) => ({
        ...obj,
        completed: completedObjectives.some(
          (co) => co.missionId === missionId && co.objectiveId === obj.id
        ),
      }));
    },
    []
  );

  const getMissionsForTab = useCallback(
    (tab: Tab) => MISSIONS.filter((m) => m.tab === tab),
    []
  );

  const rank = getRank(gameState.xp);
  const nextRank = getNextRank(gameState.xp);
  const xpProgress = nextRank
    ? Math.round(((gameState.xp - rank.minXP) / (nextRank.minXP - rank.minXP)) * 100)
    : 100;

  return {
    gameState,
    setActiveTab,
    setActiveMission,
    isMissionUnlocked,
    checkObjectiveProgress,
    addJournalEntry,
    getObjectivesForMission,
    getMissionsForTab,
    rank,
    nextRank,
    xpProgress,
  };
}
