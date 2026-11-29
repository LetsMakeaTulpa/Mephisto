export type LogLevel = "info" | "success" | "warn" | "error" | "debug";

export interface LogEntry {
  id: number;
  ts: string;
  level: LogLevel;
  source: string;
  message: string;
  projectId: string | null;
}

export type ProjectStatus = "online" | "degraded" | "offline";

export interface Project {
  id: string;
  name: string;
  env: string;
  status: ProjectStatus;
  load: number;
}

export interface MetricSample {
  cpu: number;
  memory: number;
  disk: number;
  network: number;
}

export interface MetricSeries {
  cpu: number[];
  memory: number[];
  disk: number[];
  network: number[];
}

export type ChangeStatus = "pending" | "rejected" | "executed";

export interface PendingChange {
  id: string;
  title: string;
  target: string;
  author: string;
  submittedAt: string;
  status: ChangeStatus;
  before: string;
  after: string;
}

export interface DiffLine {
  type: "add" | "del" | "ctx";
  content: string;
}
