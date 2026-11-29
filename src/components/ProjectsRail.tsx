import { projects, useStore } from "../state/Store";
import type { ProjectStatus } from "../types";

const statusColor: Record<ProjectStatus, string> = {
  online: "bg-emerald-400",
  degraded: "bg-amber-400",
  offline: "bg-red-500",
};

export default function ProjectsRail() {
  const { state, dispatch } = useStore();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-obsidian-700 bg-obsidian-900">
      <div className="border-b border-obsidian-700 px-3 py-2 text-[10px] font-bold tracking-widest text-zinc-500">
        PROJECTS
      </div>
      <button
        onClick={() => dispatch({ type: "selectProject", id: null })}
        className={`flex items-center gap-2 border-b border-obsidian-800 px-3 py-2 text-left text-xs hover:bg-obsidian-800 ${
          state.selectedProjectId === null ? "bg-obsidian-800 text-neon-cyan" : "text-zinc-400"
        }`}
      >
        <span className="text-zinc-600">▸</span> all systems
      </button>
      <div className="flex-1 overflow-y-auto">
        {projects.map((p) => (
          <button
            key={p.id}
            onClick={() => dispatch({ type: "selectProject", id: p.id })}
            className={`w-full border-b border-obsidian-800 px-3 py-2 text-left hover:bg-obsidian-800 ${
              state.selectedProjectId === p.id ? "bg-obsidian-800" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`inline-block h-1.5 w-1.5 rounded-full ${statusColor[p.status]}`} />
              <span
                className={`truncate text-xs ${
                  state.selectedProjectId === p.id ? "text-neon-cyan" : "text-zinc-300"
                }`}
              >
                {p.name}
              </span>
              <span className="ml-auto rounded bg-obsidian-700 px-1 text-[9px] uppercase text-zinc-500">
                {p.env}
              </span>
            </div>
            <div className="mt-1.5 h-1 w-full rounded bg-obsidian-700">
              <div
                className={`h-1 rounded ${
                  p.load > 80 ? "bg-red-500" : p.load > 60 ? "bg-amber-400" : "bg-neon-cyan"
                }`}
                style={{ width: `${p.load}%` }}
              />
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
