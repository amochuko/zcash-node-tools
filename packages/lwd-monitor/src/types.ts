export type LwdStatus = "UP" | "DOWN";

export interface ProbeResult {
  ok: boolean;
  height?: number;
  chain?: string;
  error?: string;
}

export interface MonitorConfig {
  endpoint: string; // "IP:PORT"
  intervalMs: number; // e.g. 60_000
  failureThreshold: number; // e.g. 3
}

export interface MonitorState {
  status: LwdStatus;
  consecutiveFailures: number;
  lastSuccessAt?: number;
  lastCheckedAt?: number;
}

export interface MonitorEvent {
  endpoint: string;
  previous: LwdStatus;
  current: LwdStatus;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export type MonitorListener = (evnt: MonitorEvent) => Promise<void> | void;
