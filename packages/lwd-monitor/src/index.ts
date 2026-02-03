import { probeLwd } from "@znt/lwd-probe";
import {
  LwdStatus,
  MonitorConfig,
  MonitorListener,
  MonitorState,
} from "./types";

export class LwdMonitor {
  private state: MonitorState = {
    status: "UP",
    consecutiveFailures: 0,
  };

  private timer?: NodeJS.Timeout;

  constructor(
    private readonly config: MonitorConfig,
    private readonly onTransition: MonitorListener,
  ) {}

  private async tick() {
    const now = Date.now();
    this.state.lastCheckedAt = now;

    let result;
    try {
      result = await probeLwd(this.config.endpoint);
    } catch (err: any) {
      result = { ok: false, error: err?.message ?? "unknown error" };
    }

    if (result.ok) {
      this.handleSuccess(now);
    } else {
      this.handleFailure(now, result.error);
    }
  }

  private async handleSuccess(timestamp: number) {
    const prevStatus = this.state.status;

    this.state.consecutiveFailures = 0;
    this.state.lastSuccessAt = timestamp;
    this.state.status = "UP";

    if (prevStatus === "DOWN") {
      await this.emitTransition(prevStatus, "UP", {
        recoveredAt: timestamp,
      });
    }
  }

  private async handleFailure(timestamp: number, error?: string) {
    this.state.consecutiveFailures++;

    if (
      this.state.status === "UP" &&
      this.state.consecutiveFailures >= this.config.failureThreshold
    ) {
      const prevStatus = this.state.status;
      this.state.status = "DOWN";

      await this.emitTransition(prevStatus, "DOWN", {
        error,
        failures: this.state.consecutiveFailures,
        lastSuccessAt: this.state.lastSuccessAt,
      });
    
    }
  }

  private async emitTransition(
    previous: LwdStatus,
    current: LwdStatus,
    metadata?: Record<string, unknown>,
  ) {
    await this.onTransition({
      endpoint: this.config.endpoint,
      previous,
      current,
      timestamp: Date.now(),
      metadata,
    });
  }

  start() {
    if (this.timer) return;

    this.timer = setInterval(() => this.tick(), this.config.intervalMs);

    // run immediately
    this.tick();
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }
}
