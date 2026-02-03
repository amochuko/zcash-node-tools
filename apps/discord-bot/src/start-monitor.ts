import { LwdMonitor } from "@znt/lwd-monitor";
import { Client, TextChannel } from "discord.js";
import { notifyLWDStatus } from "./notify-lwd-status";

export function startLwdMonitoring(
  client: Client,
  channelId: string,
  endpoint: string,
) {
  const channel = client.channels.cache.get(channelId) as TextChannel;

  const monitor = new LwdMonitor(
    { endpoint, intervalMs: 60_000, failureThreshold: 3 },
    (evnt) => notifyLWDStatus(channel, evnt),
  );

  monitor.start();

  return monitor;
}
