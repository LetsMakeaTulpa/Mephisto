import { useMemo } from "react";
import { diffLines } from "../lib/diff";

const lineStyle = {
  add: "bg-emerald-400/10 text-emerald-300",
  del: "bg-red-400/10 text-red-300",
  ctx: "text-zinc-500",
} as const;

const sign = { add: "+", del: "−", ctx: " " } as const;

export default function DiffView({ before, after }: { before: string; after: string }) {
  const lines = useMemo(() => diffLines(before, after), [before, after]);

  return (
    <div className="max-h-56 overflow-y-auto rounded border border-obsidian-700 bg-obsidian-950 text-[11px] leading-4">
      {lines.map((l, i) => (
        <div key={i} className={`flex whitespace-pre px-2 py-px ${lineStyle[l.type]}`}>
          <span className="w-4 shrink-0 select-none text-zinc-600">{sign[l.type]}</span>
          <span className="min-w-0 flex-1">{l.content === "" ? " " : l.content}</span>
        </div>
      ))}
    </div>
  );
}
