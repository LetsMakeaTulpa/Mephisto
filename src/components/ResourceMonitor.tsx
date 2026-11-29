import { useStore } from "../state/Store";

interface MetricDef {
  key: "cpu" | "memory" | "disk" | "network";
  label: string;
  unit: string;
  max: number;
  color: string;
}

const defs: MetricDef[] = [
  { key: "cpu", label: "CPU", unit: "%", max: 100, color: "#22d3ee" },
  { key: "memory", label: "MEM", unit: "%", max: 100, color: "#a78bfa" },
  { key: "disk", label: "DISK", unit: "%", max: 100, color: "#34d399" },
  { key: "network", label: "NET", unit: "Mb/s", max: 1000, color: "#fbbf24" },
];

function Sparkline({ data, color, max }: { data: number[]; color: string; max: number }) {
  const w = 100;
  const h = 24;
  const pts = data
    .map((v, i) => `${((i / Math.max(data.length - 1, 1)) * w).toFixed(1)},${(h - (v / max) * h).toFixed(1)}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-6 w-full">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function ResourceMonitor() {
  const { state } = useStore();

  return (
    <section className="flex shrink-0 flex-col border-b border-obsidian-700 bg-obsidian-900">
      <div className="border-b border-obsidian-700 px-3 py-2 text-[10px] font-bold tracking-widest text-zinc-500">
        RESOURCE MONITORING
      </div>
      <div className="grid grid-cols-2 gap-px bg-obsidian-700/50">
        {defs.map((d) => {
          const series = state.metrics[d.key];
          const current = series[series.length - 1] ?? 0;
          const pct = Math.round((current / d.max) * 100);
          return (
            <div key={d.key} className="bg-obsidian-900 p-2">
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] font-bold tracking-widest text-zinc-500">{d.label}</span>
                <span className="text-xs tabular-nums" style={{ color: d.color }}>
                  {current}
                  <span className="ml-0.5 text-[9px] text-zinc-600">{d.unit}</span>
                </span>
              </div>
              <div className="mt-1 h-1 w-full rounded bg-obsidian-700">
                <div
                  className="h-1 rounded transition-all duration-700"
                  style={{ width: `${pct}%`, backgroundColor: d.color }}
                />
              </div>
              <Sparkline data={series} color={d.color} max={d.max} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
