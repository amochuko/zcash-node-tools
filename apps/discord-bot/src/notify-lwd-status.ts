import type { MonitorEvent } from "@znt/lwd-monitor";
import { TextChannel } from "discord.js";

export async function notifyLWDStatus(channel: TextChannel, evnt: MonitorEvent) {
  if (evnt.current === "DOWN") {
    await channel.send(
      [
        "🔴 **LWD Down**",
        "",
        `Endpoint: \`${evnt.endpoint}\``,
        `Last success: ${evnt.metadata?.lastSuccessAt ? `<t:${Math.floor((evnt.metadata?.lastCheckedAt as number) / 1000)}:R>` : "unknown"}`,
        evnt.metadata?.error ? `Error: \`${evnt.metadata.error}\`` : "",
      ].join("\n"),
    );
  }

  if (evnt.current === "UP") {
    await channel.send(
      [
        "🟢 **LWD Recovered**",
        "",
        `Endpoint: \`${evnt.endpoint}\``,
        `Recovered at: <t: ${Math.floor(evnt?.timestamp / 1000)}:R>`,
      ].join("\n"),
    );
  }
}
