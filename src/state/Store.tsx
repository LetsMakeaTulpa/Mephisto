import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type {
  LogEntry,
  LogLevel,
  MetricSample,
  MetricSeries,
  PendingChange,
} from "../types";
import {
  initialChanges,
  initialLogs,
  makeLog,
  now,
  projects,
  seedMetrics,
} from "../data/mock";

const MAX_LOGS = 400;
const MAX_SAMPLES = 60;
const MAX_CHANGES = 12;

export interface State {
  selectedProjectId: string | null;
  levelFilter: LogLevel | "all";
  logs: LogEntry[];
  metrics: MetricSeries;
  changes: PendingChange[];
  selectedChangeId: string | null;
}

type Action =
  | { type: "selectProject"; id: string | null }
  | { type: "setLevelFilter"; level: LogLevel | "all" }
  | { type: "tick"; sample: MetricSample; logs: LogEntry[]; change?: PendingChange }
  | { type: "selectChange"; id: string | null }
  | { type: "approve"; id: string }
  | { type: "reject"; id: string };

function seedSeries(): MetricSeries {
  const samples = seedMetrics(MAX_SAMPLES);
  return {
    cpu: samples.map((s) => Math.round(s.cpu)),
    memory: samples.map((s) => Math.round(s.memory)),
    disk: samples.map((s) => Math.round(s.disk)),
    network: samples.map((s) => Math.round(s.network)),
  };
}

const initialState: State = {
  selectedProjectId: null,
  levelFilter: "all",
  logs: initialLogs,
  metrics: seedSeries(),
  changes: initialChanges,
  selectedChangeId: initialChanges[0]?.id ?? null,
};

function pushCapped<T>(arr: T[], items: T[], cap: number): T[] {
  const next = [...arr, ...items];
  return next.length > cap ? next.slice(next.length - cap) : next;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "selectProject":
      return { ...state, selectedProjectId: action.id };
    case "setLevelFilter":
      return { ...state, levelFilter: action.level };
    case "selectChange":
      return { ...state, selectedChangeId: action.id };
    case "tick": {
      const metrics: MetricSeries = {
        cpu: pushCapped(state.metrics.cpu, [Math.round(action.sample.cpu)], MAX_SAMPLES),
        memory: pushCapped(state.metrics.memory, [Math.round(action.sample.memory)], MAX_SAMPLES),
        disk: pushCapped(state.metrics.disk, [Math.round(action.sample.disk)], MAX_SAMPLES),
        network: pushCapped(state.metrics.network, [Math.round(action.sample.network)], MAX_SAMPLES),
      };
      const changes = action.change
        ? [action.change, ...state.changes].slice(0, MAX_CHANGES)
        : state.changes;
      return {
        ...state,
        metrics,
        logs: pushCapped(state.logs, action.logs, MAX_LOGS),
        changes,
      };
    }
    case "approve": {
      const change = state.changes.find((c) => c.id === action.id);
      if (!change || change.status !== "pending") return state;
      const logs: LogEntry[] = [
        makeLog("success", "approval", `change approved by operator: ${change.title}`, null),
        makeLog("info", "executor", `executing ${change.target} ...`, null),
        makeLog("success", "executor", `change applied successfully: ${change.title}`, null),
      ];
      return {
        ...state,
        changes: state.changes.map((c) =>
          c.id === action.id ? { ...c, status: "executed" as const } : c,
        ),
        logs: pushCapped(state.logs, logs, MAX_LOGS),
      };
    }
    case "reject": {
      const change = state.changes.find((c) => c.id === action.id);
      if (!change || change.status !== "pending") return state;
      const logs: LogEntry[] = [
        makeLog("warn", "approval", `change rejected by operator: ${change.title}`, null),
      ];
      return {
        ...state,
        changes: state.changes.map((c) =>
          c.id === action.id ? { ...c, status: "rejected" as const } : c,
        ),
        logs: pushCapped(state.logs, logs, MAX_LOGS),
      };
    }
    default:
      return state;
  }
}

interface StoreContextValue {
  state: State;
  dispatch: React.Dispatch<Action>;
  pendingCount: number;
  clock: string;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo<StoreContextValue>(
    () => ({
      state,
      dispatch,
      pendingCount: state.changes.filter((c) => c.status === "pending").length,
      clock: now(),
    }),
    [state],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export { projects };
