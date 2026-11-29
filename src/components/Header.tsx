import { useEffect, useState } from "react";
import { useStore } from "../state/Store";
import { now } from "../data/mock";

export default function Header() {
  const { pendingCount } = useStore();
  const [clock, setClock] = useState(now());

  useEffect(() => {
    const t = setInterval(() => setClock(now()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="flex h-11 shrink-0 items-center gap-4 border-b border-obsidian-700 bg-obsidian-900 px-4">
      <div className="flex items-center gap-2">
        <span className="live-dot inline-block h-2 w-2 rounded-full bg-neon-cyan" />
        <span className="text-sm font-bold tracking-widest text-zinc-100">
          MEPHISTO<span className="text-neon-cyan"> // </span>ADMIN CONSOLE
        </span>
      </div>
      <div className="ml-auto flex items-center gap-4 text-[11px] text-zinc-500">
        <span
          className={`rounded border px-1.5 py-0.5 ${
            pendingCount > 0
              ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
              : "border-obsidian-600 bg-obsidian-800 text-zinc-500"
          }`}
        >
          {pendingCount} PENDING APPROVAL
        </span>
        <span className="text-zinc-600">OPERATOR: local</span>
        <span className="tabular-nums text-neon-violet">{clock}</span>
      </div>
    </header>
  );
}
