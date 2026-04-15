import type { JournalEntry } from "../hooks/useGameState";
import { COMMAND_EXPLANATIONS } from "../data/commandExplanations";

interface CommandJournalProps {
  entries: JournalEntry[];
}

export default function CommandJournal({ entries }: CommandJournalProps) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[#8b949e] text-xs font-mono p-4 gap-2">
        <div className="text-2xl">📖</div>
        <div>Commands you run will be logged here</div>
        <div className="text-[10px]">Learn why each command matters</div>
      </div>
    );
  }

  // Group unique commands
  const seen = new Set<string>();
  const unique: JournalEntry[] = [];
  for (let i = entries.length - 1; i >= 0; i--) {
    const cmd = entries[i].command.split(" ")[0];
    if (!seen.has(cmd)) {
      seen.add(cmd);
      unique.push(entries[i]);
    }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-3 pt-3 pb-2 border-b border-[#21262d] shrink-0">
        <div className="text-[10px] text-[#8b949e] font-mono tracking-widest">
          COMMAND JOURNAL — {seen.size} UNIQUE COMMANDS
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {unique.map((entry) => {
          const cmd = entry.command.split(" ")[0];
          const explanation = COMMAND_EXPLANATIONS[cmd];
          return (
            <div key={entry.id} className="journal-entry py-1 fade-in-up">
              <div className="flex items-center gap-2 mb-0.5">
                <code className="text-[#00ff41] text-xs font-bold">{entry.command}</code>
                {explanation && (
                  <span className="text-[9px] text-[#8b949e] bg-[#21262d] px-1 rounded">
                    {explanation.category}
                  </span>
                )}
              </div>
              {explanation && (
                <div className="text-[10px] text-[#8b949e] leading-relaxed">
                  {explanation.description}
                </div>
              )}
              {explanation?.flags && explanation.flags.slice(0, 2).map((f) => (
                <div key={f.flag} className="flex gap-1 text-[10px] mt-0.5">
                  <code className="text-[#00ffff]">{f.flag}</code>
                  <span className="text-[#8b949e]">— {f.meaning}</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
