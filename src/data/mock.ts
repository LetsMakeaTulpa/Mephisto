import type {
  LogEntry,
  LogLevel,
  MetricSample,
  PendingChange,
  Project,
} from "../types";

let logId = 1;

export function now(): string {
  const d = new Date();
  return d.toLocaleTimeString("en-GB", { hour12: false });
}

export function makeLog(
  level: LogLevel,
  source: string,
  message: string,
  projectId: string | null = null,
): LogEntry {
  return { id: logId++, ts: now(), level, source, message, projectId };
}

export const projects: Project[] = [
  { id: "core-api", name: "core-api", env: "prod", status: "online", load: 62 },
  { id: "billing-svc", name: "billing-svc", env: "prod", status: "degraded", load: 81 },
  { id: "web-frontend", name: "web-frontend", env: "prod", status: "online", load: 34 },
  { id: "ml-inference", name: "ml-inference", env: "staging", status: "online", load: 47 },
  { id: "edge-cache", name: "edge-cache", env: "prod", status: "offline", load: 0 },
];

export const initialLogs: LogEntry[] = [
  makeLog("info", "bootstrap", "console session started", null),
  makeLog("info", "auth", "operator signed in from 127.0.0.1", null),
  makeLog("success", "core-api", "health check 200 OK (42ms)", "core-api"),
  makeLog("info", "deploy", "pipeline #1182 finished in 3m 12s", null),
  makeLog("warn", "billing-svc", "p99 latency above threshold: 812ms", "billing-svc"),
  makeLog("debug", "queue", "drained 1,204 jobs from payments queue", null),
  makeLog("info", "edge-cache", "node eu-central-1 unreachable, rerouting", "edge-cache"),
  makeLog("error", "edge-cache", "health check failed: connection refused", "edge-cache"),
  makeLog("info", "db", "replication lag 120ms on replica-2", null),
  makeLog("success", "core-api", "deploy api v2.4.0 promoted to prod", "core-api"),
  makeLog("debug", "auth", "token refresh for service account svc-ci", null),
  makeLog("warn", "ml-inference", "gpu utilization 96% on staging worker", "ml-inference"),
  makeLog("info", "web-frontend", "cache hit ratio 94.2%", "web-frontend"),
  makeLog("success", "core-api", "backup snapshot s3://backups/0412 completed", "core-api"),
];

export function seedMetrics(count: number): MetricSample[] {
  const out: MetricSample[] = [];
  let cpu = 55;
  let memory = 61;
  let disk = 44;
  let network = 320;
  for (let i = 0; i < count; i++) {
    cpu = clamp(cpu + (Math.random() - 0.5) * 9, 4, 98);
    memory = clamp(memory + (Math.random() - 0.5) * 2.5, 40, 92);
    disk = clamp(disk + (Math.random() - 0.5) * 0.4, 38, 70);
    network = clamp(network + (Math.random() - 0.5) * 140, 40, 980);
    out.push({ cpu, memory, disk, network });
  }
  return out;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

export function nextMetric(prev: MetricSample): MetricSample {
  const s = seedMetrics(1)[0];
  return {
    cpu: clamp(prev.cpu + (s.cpu - 55), 3, 99),
    memory: clamp(prev.memory + (s.memory - 61), 35, 95),
    disk: clamp(prev.disk + (s.disk - 44) * 0.1, 30, 75),
    network: clamp(prev.network + (s.network - 320), 20, 1000),
  };
}

const logSources = ["core-api", "deploy", "auth", "db", "queue", "scheduler", "net", "web-frontend"];

const logTemplates: Array<[LogLevel, string]> = [
  ["info", "connection pool refreshed (size=20)"],
  ["debug", "GC pause 12ms, heap 412MB"],
  ["info", "config reload requested by operator"],
  ["success", "health check 200 OK (31ms)"],
  ["warn", "retrying upstream request (attempt 2/5)"],
  ["info", "cron job 'nightly-rollup' started"],
  ["debug", "cache miss key=user:session:{id}"],
  ["warn", "disk pressure on /var/log: 78% used"],
  ["error", "upstream timeout after 5000ms"],
  ["success", "queued 56 events to sink 'telemetry'"],
  ["info", "TLS certificate valid until 2026-03-01"],
  ["debug", "heartbeat ack from node {node}"],
];

export function randomLog(): LogEntry {
  const [level, msg] = logTemplates[Math.floor(Math.random() * logTemplates.length)];
  const source = logSources[Math.floor(Math.random() * logSources.length)];
  const projectId =
    source === "net" || source === "deploy" || source === "auth"
      ? null
      : projects.some((p) => p.id === source)
        ? source
        : null;
  return makeLog(level, source, msg.replace("{id}", String(Math.floor(Math.random() * 9000 + 1000))).replace("{node}", `node-${Math.floor(Math.random() * 6 + 1)}`), projectId);
}

const changeTemplates: Array<Omit<PendingChange, "id" | "submittedAt" | "status">> = [
  {
    title: "Raise nginx worker connections",
    target: "edge / nginx.conf",
    author: "svc-ci",
    before: ["worker_processes auto;", "events {", "  worker_connections 1024;", "}", ""].join("\n"),
    after: ["worker_processes auto;", "events {", "  worker_connections 4096;", "}", ""].join("\n"),
  },
  {
    title: "Bump core-api to v2.4.1",
    target: "core-api / package.json",
    author: "mara",
    before: ['{', '  "name": "core-api",', '  "version": "2.4.0",', '  "private": true', '}'].join("\n"),
    after: ['{', '  "name": "core-api",', '  "version": "2.4.1",', '  "private": true', '}'].join("\n"),
  },
  {
    title: "Allow internal subnet on 443",
    target: "firewall / rules.v4",
    author: "ops-bot",
    before: ["-A INPUT -p tcp --dport 22 -j ACCEPT", "-A INPUT -p tcp --dport 443 -s 203.0.113.0/24 -j ACCEPT", ""].join("\n"),
    after: ["-A INPUT -p tcp --dport 22 -j ACCEPT", "-A INPUT -p tcp --dport 443 -s 203.0.113.0/24 -j ACCEPT", "-A INPUT -p tcp --dport 443 -s 10.0.0.0/8 -j ACCEPT", ""].join("\n"),
  },
  {
    title: "Increase postgres max_connections",
    target: "db / postgresql.conf",
    author: "dba",
    before: ["max_connections = 100", "shared_buffers = 256MB", ""].join("\n"),
    after: ["max_connections = 200", "shared_buffers = 256MB", ""].join("\n"),
  },
  {
    title: "Scale ml-inference replicas 2 → 4",
    target: "ml-inference / deploy.yaml",
    author: "mara",
    before: ["spec:", "  replicas: 2", "  template:", "    spec:", "      containers:", "        - name: inference", ""].join("\n"),
    after: ["spec:", "  replicas: 4", "  template:", "    spec:", "      containers:", "        - name: inference", ""].join("\n"),
  },
];

let changeCounter = 0;

export function randomChange(): PendingChange {
  const t = changeTemplates[changeCounter % changeTemplates.length];
  changeCounter++;
  return {
    ...t,
    id: crypto.randomUUID(),
    submittedAt: now(),
    status: "pending",
  };
}

export const initialChanges: PendingChange[] = [
  { ...changeTemplates[0], id: crypto.randomUUID(), submittedAt: now(), status: "pending" },
  { ...changeTemplates[1], id: crypto.randomUUID(), submittedAt: now(), status: "pending" },
];
