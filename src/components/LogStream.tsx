import { useEffect, useRef } from "react";
import { useStore } from "../state/Store";
import type { LogLevel } from "../types";

const levels: Array<LogLevel | "all"> = ["all", "info", "success", "warn", "error", "debug"];

const levelColor: Record<LogLevel, string> = {
  info: "text-cyan-400",
  success: "text-emerald-400",
  warn: "text-amber-400",
  error: "text-red-400",
  debug: "text-zinc-500",
};

const levelBg: Record<LogLevel, string> = {
  info: "bg-cyan-400/10 border-cyan-400/30",
  success: "bg-emerald-400/10 border-emerald-400/30",
  warn: "bg-amber-400/10 border-amber-400/30",
  error: "bg-red-400/10 border-red-400/30",
  debug: "bg-zinc-400/10 border-zinc-400/20",
};

export default function LogStream() {
  const { state, dispatch } = useStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  const visible = state.logs.filter(
    (l) =>
      (state.levelFilter === "all" || l.level === state.levelFilter) &&
      (state.selectedProjectId === null || l.projectId === null || l.projectId === state.selectedProjectId),
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [visible.length]);

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-obsidian-950">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-obsidian-700 bg-obsidian-900 px-3">
        <span className="text-[10px] font-bold tracking-widest text-zinc-500">SYSTEM LOGS</span>
        <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-neon-violet" />
        <div className="ml-auto flex gap-1">
          {levels.map((lv) => (
            <button
              key={lv}
              onClick={() => dispatch({ type: "setLevelFilter", level: lv })}
              className={`rounded border px-1.5 py-0.5 text-[10px] uppercase ${
                state.levelFilter === lv
                  ? "border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan"
                  : "border-obsidian-600 bg-obsidian-800 text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {lv}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-2 text-[11px] leading-5">
        {visible.map((l) => (
          <div key={l.id} className="flex gap-2 border-b border-obsidian-900/60 py-0.5 hover:bg-obsidian-900">
            <span className="shrink-0 tabular-nums text-zinc-600">{l.ts}</span>
            <span
              className={`w-14 shrink-0 rounded border px-1 text-center text-[9px] font-bold uppercase ${levelBg[l.level]} ${levelColor[l.level]}`}
            >
              {l.level}
            </span>
            <span className="w-24 shrink-0 truncate text-neon-violet/80">{l.source}</span>
            <span className="min-w-0 flex-1 truncate text-zinc-300" title={l.message}>
              {l.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </main>
  );
}
