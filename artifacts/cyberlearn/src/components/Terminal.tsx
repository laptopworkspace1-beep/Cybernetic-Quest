import { useRef, useEffect, useState, useCallback, KeyboardEvent } from "react";
import type { TerminalLine, TerminalState } from "../hooks/useTerminal";
import { COMMAND_EXPLANATIONS } from "../data/commandExplanations";

interface TerminalProps {
  lines: TerminalLine[];
  state: TerminalState;
  onExecute: (cmd: string) => void;
  onNavigateHistory: (dir: "up" | "down") => void;
  getCurrentHistoryEntry: () => string;
  mistakeMessage: string | null;
  commandPopup: string | null;
  onClear: () => void;
}

export default function Terminal({
  lines,
  state,
  onExecute,
  onNavigateHistory,
  getCurrentHistoryEntry,
  mistakeMessage,
  commandPopup,
  onClear,
}: TerminalProps) {
  const [inputValue, setInputValue] = useState("");
  const [shakeInput, setShakeInput] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    if (mistakeMessage) {
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 500);
    }
  }, [mistakeMessage]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        const val = inputValue.trim();
        if (!val) return;
        if (val === "clear") {
          onClear();
          setInputValue("");
          return;
        }
        onExecute(val);
        setInputValue("");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        onNavigateHistory("up");
        const entry = getCurrentHistoryEntry();
        if (entry) setInputValue(entry);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        onNavigateHistory("down");
        const entry = getCurrentHistoryEntry();
        setInputValue(entry || "");
      } else if (e.key === "Tab") {
        e.preventDefault(); // No autocomplete — by design
      } else if (e.key === "l" && e.ctrlKey) {
        e.preventDefault();
        onClear();
      } else if (e.key === "c" && e.ctrlKey) {
        e.preventDefault();
        if (inputValue) {
          onExecute(inputValue + "^C");
          setInputValue("");
        }
      }
    },
    [inputValue, onExecute, onNavigateHistory, getCurrentHistoryEntry, onClear]
  );

  const focusInput = () => inputRef.current?.focus();

  const getLineColor = (type: TerminalLine["type"]) => {
    switch (type) {
      case "input": return "text-[#00ff41]";
      case "error": return "text-[#ff5555]";
      case "success": return "text-[#00ff41]";
      case "info": return "text-[#00ffff]";
      case "warning": return "text-[#ffb86c]";
      default: return "text-[#c9d1d9]";
    }
  };

  const prompt = `${state.env?.USER || "hacker"}@lab:${state.currentPath}$`;
  const popupData = commandPopup ? COMMAND_EXPLANATIONS[commandPopup] : null;

  return (
    <div className="flex flex-col h-full terminal-window" onClick={focusInput}>
      {/* macOS-style title bar */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-[#1c2128] border-b border-[#30363d] rounded-t-lg select-none">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#ff5f57] hover:brightness-110 cursor-pointer" title="Close" />
          <div className="w-3 h-3 rounded-full bg-[#febc2e] hover:brightness-110 cursor-pointer" title="Minimize" />
          <div className="w-3 h-3 rounded-full bg-[#28c840] hover:brightness-110 cursor-pointer" title="Maximize" />
        </div>
        <div className="flex-1 text-center text-xs text-[#8b949e] font-mono tracking-wider">
          hacker@lab-machine — bash
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onClear(); }}
          className="text-xs text-[#8b949e] hover:text-[#00ff41] transition-colors px-1"
          title="Clear terminal"
        >
          ✕ clear
        </button>
      </div>

      {/* Command popup */}
      {popupData && (
        <div className="command-popup absolute top-12 right-4 z-50 w-72 rounded-lg p-3 text-xs fade-in-up pointer-events-none">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[#00ffff] font-bold">{popupData.command}</span>
            <span className="text-[#8b949e] text-[10px] bg-[#21262d] px-1.5 py-0.5 rounded">{popupData.category}</span>
          </div>
          <div className="text-[#c9d1d9] text-[11px] mb-1">{popupData.description}</div>
          <div className="text-[#8b949e] text-[10px] font-mono">{popupData.syntax}</div>
        </div>
      )}

      {/* Mistake debugger */}
      {mistakeMessage && (
        <div className="mx-3 mt-2 error-box rounded px-3 py-2 text-xs text-[#ff5555] fade-in-up">
          <span className="font-bold">⚠ Debugger: </span>{mistakeMessage}
        </div>
      )}

      {/* Terminal output */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed"
        style={{ minHeight: 0 }}
      >
        {lines.map((line) => (
          <div
            key={line.id}
            className={`${getLineColor(line.type)} whitespace-pre-wrap break-all fade-in-up`}
            style={{ animationDelay: "0ms" }}
          >
            {line.type === "input" ? (
              <span>{line.content}</span>
            ) : (
              <span>{line.content}</span>
            )}
          </div>
        ))}
      </div>

      {/* Input line */}
      <div
        className={`flex items-center gap-2 px-4 py-3 border-t border-[#21262d] bg-[#0d1117] rounded-b-lg ${
          shakeInput ? "shake-animation" : ""
        }`}
      >
        <span className="text-[#00ff41] text-sm font-mono whitespace-nowrap shrink-0 select-none">
          {prompt}
        </span>
        <div className="flex items-center flex-1 min-w-0">
          <input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-[#00ff41] text-sm font-mono outline-none caret-[#00ff41] min-w-0"
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            placeholder=""
            autoFocus
          />
          <span className="cursor-blink text-[#00ff41] ml-0.5 select-none">█</span>
        </div>
      </div>
    </div>
  );
}
