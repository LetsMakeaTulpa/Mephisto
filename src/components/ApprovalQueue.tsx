import { useStore } from "../state/Store";
import type { ChangeStatus } from "../types";
import DiffView from "./DiffView";

const statusChip: Record<ChangeStatus, string> = {
  pending: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  rejected: "border-red-400/40 bg-red-400/10 text-red-300",
  executed: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
};

export default function ApprovalQueue() {
  const { state, dispatch, pendingCount } = useStore();

  const ordered = [...state.changes].sort((a, b) => {
    const rank: Record<ChangeStatus, number> = { pending: 0, executed: 1, rejected: 2 };
    return rank[a.status] - rank[b.status];
  });

  const selected = state.changes.find((c) => c.id === state.selectedChangeId) ?? null;

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-obsidian-900">
      <div className="flex items-center gap-2 border-b border-obsidian-700 px-3 py-2">
        <span className="text-[10px] font-bold tracking-widest text-zinc-500">CHANGE APPROVAL</span>
        <span
          className={`rounded border px-1.5 py-0.5 text-[9px] font-bold ${
            pendingCount > 0
              ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
              : "border-obsidian-600 text-zinc-600"
          }`}
        >
          {pendingCount} PENDING
        </span>
      </div>

      <div className="max-h-40 shrink-0 overflow-y-auto border-b border-obsidian-700">
        {ordered.map((c) => (
          <button
            key={c.id}
            onClick={() => dispatch({ type: "selectChange", id: c.id })}
            className={`flex w-full items-center gap-2 border-b border-obsidian-800 px-3 py-1.5 text-left hover:bg-obsidian-800 ${
              state.selectedChangeId === c.id ? "bg-obsidian-800" : ""
            }`}
          >
            <span className={`rounded border px-1 text-[9px] font-bold uppercase ${statusChip[c.status]}`}>
              {c.status}
            </span>
            <span
              className={`min-w-0 flex-1 truncate text-[11px] ${
                state.selectedChangeId === c.id ? "text-neon-cyan" : "text-zinc-300"
              }`}
            >
              {c.title}
            </span>
            <span className="shrink-0 text-[9px] tabular-nums text-zinc-600">{c.submittedAt}</span>
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
        {selected ? (
          <>
            <div>
              <div className="text-xs font-bold text-zinc-100">{selected.title}</div>
              <div className="mt-0.5 text-[10px] text-zinc-500">
                {selected.target} · by {selected.author} · {selected.submittedAt}
              </div>
            </div>
            <DiffView before={selected.before} after={selected.after} />
            {selected.status === "pending" ? (
              <div className="mt-auto flex gap-2 pt-1">
                <button
                  onClick={() => dispatch({ type: "approve", id: selected.id })}
                  className="flex-1 rounded border border-emerald-400/50 bg-emerald-400/10 px-2 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-400/20"
                >
                  APPROVE &amp; EXECUTE
                </button>
                <button
                  onClick={() => dispatch({ type: "reject", id: selected.id })}
                  className="flex-1 rounded border border-red-400/50 bg-red-400/10 px-2 py-1.5 text-[11px] font-bold text-red-300 hover:bg-red-400/20"
                >
                  REJECT
                </button>
              </div>
            ) : (
              <div className={`rounded border px-2 py-1.5 text-center text-[11px] font-bold uppercase ${statusChip[selected.status]}`}>
                {selected.status} — no further action
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-[11px] text-zinc-600">
            no change selected
          </div>
        )}
      </div>
    </section>
  );
}
