import { useState, useEffect, useCallback } from "react";
import { useTerminal } from "./hooks/useTerminal";
import { useGameState } from "./hooks/useGameState";
import { MISSIONS, TABS, type Tab } from "./data/missions";
import { COMMAND_EXPLANATIONS } from "./data/commandExplanations";
import Terminal from "./components/Terminal";
import MissionPanel from "./components/MissionPanel";
import MissionList from "./components/MissionList";
import VisualPanel from "./components/VisualPanel";
import PlayerStats from "./components/PlayerStats";
import CommandJournal from "./components/CommandJournal";

type RightView = "mission" | "journal";

export default function App() {
  const terminal = useTerminal();
  const game = useGameState();
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const [rightView, setRightView] = useState<RightView>("mission");

  // Sync terminal commands with objective validation
  useEffect(() => {
    if (!terminal.lastCommand) return;
    const { cmd, args, output } = terminal.lastCommand;

    // Run strict objective validation
    game.checkObjectiveProgress(cmd, args, output, {
      currentPath: terminal.termState.currentPath,
      commandHistory: terminal.termState.commandHistory,
      filesRead: terminal.termState.filesRead,
      commandsRun: terminal.termState.commandsRun,
    });

    // Add to journal
    if (COMMAND_EXPLANATIONS[cmd]) {
      game.addJournalEntry({
        command: terminal.lastCommand.cmd + " " + args.join(" ").trim(),
        explanation: COMMAND_EXPLANATIONS[cmd]?.description || "",
        missionId: game.gameState.activeMissionId,
      });
    }
  }, [terminal.lastCommand]);

  // Clear terminal on clear command
  useEffect(() => {
    if (terminal.lastCommand?.output === "__CLEAR__") {
      terminal.clearTerminal();
    }
  }, [terminal.lastCommand]);

  const activeMission = MISSIONS.find((m) => m.id === game.gameState.activeMissionId) || null;
  const objectives = game.getObjectivesForMission(
    game.gameState.activeMissionId,
    game.gameState.completedObjectives
  );
  const isMissionComplete = game.gameState.completedMissions.includes(game.gameState.activeMissionId);
  const tabMissions = game.getMissionsForTab(game.gameState.activeTab);

  const handleShowHint = useCallback((hint: string) => {
    setActiveHint(hint);
  }, []);

  const handleDismissHint = useCallback(() => {
    setActiveHint(null);
  }, []);

  const handleSelectMission = useCallback(
    (id: string) => {
      game.setActiveMission(id);
      setActiveHint(null);
    },
    [game.setActiveMission]
  );

  const totalMissions = MISSIONS.length;
  const completedCount = game.gameState.completedMissions.length;

  return (
    <div className="flex flex-col h-screen bg-[#0d1117] text-[#c9d1d9] font-mono overflow-hidden select-none">

      {/* ── Top Header ─────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 py-2 bg-[#0d1117] border-b border-[#21262d] shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="text-[#00ff41] font-bold text-sm tracking-widest neon-glow">
            ◈ CYBERLAB
          </div>
          <div className="hidden sm:block text-[10px] text-[#8b949e] font-mono tracking-wider">
            RED TEAM SIMULATOR
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex items-center gap-0.5">
          {TABS.map((tab) => {
            const tabMissionsDone = MISSIONS.filter(
              (m) => m.tab === tab && game.gameState.completedMissions.includes(m.id)
            ).length;
            const tabTotal = MISSIONS.filter((m) => m.tab === tab).length;
            const isActive = game.gameState.activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => game.setActiveTab(tab)}
                className={`px-3 py-1.5 text-xs font-mono transition-all border-b-2 whitespace-nowrap ${
                  isActive ? "tab-active" : "tab-inactive"
                }`}
              >
                <span>{tab}</span>
                <span className="ml-1.5 text-[9px] opacity-60">
                  {tabMissionsDone}/{tabTotal}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Stats */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-2 text-xs">
            <span className="xp-badge px-2 py-0.5 rounded font-mono font-bold text-[#00ff41]">
              {game.gameState.xp} XP
            </span>
            <span className="rank-badge px-2 py-0.5 rounded font-mono text-[#bf5fff] text-[10px]">
              {game.rank.icon} {game.rank.name}
            </span>
            <span className="text-[10px] text-[#8b949e]">
              {completedCount}/{totalMissions}
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Layout ────────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* ── Left Sidebar: Mission List ────────────────────────── */}
        <aside className="w-56 shrink-0 flex flex-col border-r border-[#21262d] bg-[#0d1117] overflow-hidden">
          <div className="px-3 py-2 border-b border-[#21262d] bg-[#161b22] shrink-0">
            <div className="text-[10px] text-[#8b949e] font-mono tracking-widest">
              {game.gameState.activeTab.toUpperCase()} MISSIONS
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            <MissionList
              missions={tabMissions}
              activeMissionId={game.gameState.activeMissionId}
              completedMissions={game.gameState.completedMissions}
              isMissionUnlocked={game.isMissionUnlocked}
              onSelect={handleSelectMission}
              completedObjectives={game.gameState.completedObjectives}
            />
          </div>
        </aside>

        {/* ── Center: Terminal ──────────────────────────────────── */}
        <main className="flex flex-col flex-1 min-w-0 overflow-hidden">
          {/* Terminal takes top 65%, Visual panel takes bottom 35% */}
          <div className="flex flex-col h-full">
            <div className="flex-1 min-h-0 relative">
              <Terminal
                lines={terminal.lines}
                state={terminal.termState}
                onExecute={terminal.executeCommand}
                onNavigateHistory={terminal.navigateHistory}
                getCurrentHistoryEntry={terminal.getCurrentHistoryEntry}
                mistakeMessage={terminal.mistakeMessage}
                commandPopup={terminal.commandPopup}
                onClear={terminal.clearTerminal}
              />
            </div>

            {/* Visual Learning Panel */}
            <div className="h-56 shrink-0 border-t border-[#21262d] overflow-hidden">
              <VisualPanel
                animationType={activeMission?.animation}
                animationTrigger={terminal.animationTrigger}
                currentPath={terminal.termState.currentPath}
                lastCommand={terminal.lastCommand}
                onClearTrigger={() => terminal.setAnimationTrigger(null)}
              />
            </div>
          </div>
        </main>

        {/* ── Right Sidebar: Mission Panel + Journal ────────────── */}
        <aside className="w-72 shrink-0 flex flex-col border-l border-[#21262d] bg-[#0d1117] overflow-hidden">
          {/* Player stats */}
          <PlayerStats
            xp={game.gameState.xp}
            rank={game.rank}
            nextRank={game.nextRank}
            xpProgress={game.xpProgress}
            skills={game.gameState.skills}
            completedMissions={completedCount}
            totalMissions={totalMissions}
          />

          {/* View toggle */}
          <div className="flex border-b border-[#21262d] bg-[#161b22] shrink-0">
            <button
              onClick={() => setRightView("mission")}
              className={`flex-1 py-2 text-xs font-mono transition-colors ${
                rightView === "mission"
                  ? "text-[#00ff41] bg-[#00ff4110] border-b-2 border-[#00ff41]"
                  : "text-[#8b949e] hover:text-[#c9d1d9]"
              }`}
            >
              📋 Mission
            </button>
            <button
              onClick={() => setRightView("journal")}
              className={`flex-1 py-2 text-xs font-mono transition-colors ${
                rightView === "journal"
                  ? "text-[#00ff41] bg-[#00ff4110] border-b-2 border-[#00ff41]"
                  : "text-[#8b949e] hover:text-[#c9d1d9]"
              }`}
            >
              📖 Journal
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {rightView === "mission" ? (
              <MissionPanel
                activeMission={activeMission}
                objectives={objectives}
                xpGained={game.gameState.xpGained}
                isMissionComplete={isMissionComplete}
                onShowHint={handleShowHint}
                activeHint={activeHint}
                onDismissHint={handleDismissHint}
              />
            ) : (
              <CommandJournal entries={game.gameState.commandJournal} />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
