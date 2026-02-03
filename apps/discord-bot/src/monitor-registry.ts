import { LwdMonitor } from "@znt/lwd-monitor";

// A registry for the Monitor(s) so it easier to start and stop
export class MonitorRegistry {
  private monitors = new Map<string, LwdMonitor>();

  add(endpoint: string, monitor: LwdMonitor) {
    if (this.monitors.has(endpoint)) {
      throw new Error("Monitor already exists");
    }

    this.monitors.set(endpoint, monitor);
  }

  remove(endpoint: string) {
    const monitor = this.monitors.get(endpoint);

    if (!monitor) return false;

    monitor.stop();
    this.monitors.delete(endpoint);
    return true;
  }

  has(endpoint: string) {
    if (endpoint.length === 0) {
      throw new Error("Cannot have any an empty endpoint");
    }

    return this.monitors.has(endpoint);
  }

  list() {
    return [...this.monitors.keys()];
  }
}
