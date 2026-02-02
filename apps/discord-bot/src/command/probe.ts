import { probeLwd } from "@znt/lwd-probe";
import { ChatInputCommandInteraction } from "discord.js";

export async function probeCommand(i: ChatInputCommandInteraction) {
  const endpoint = i.options.getString("endpoint", true);
  await i.deferReply({ ephemeral: true });

  try {
    const result = await probeLwd(endpoint);

    if (!result.ok) {
      await i.editReply(`**Probe failed**\n\`${result.error}\``);

      return;
    }

    const lines = [
      `✅ **Lightwalletd reachable**`,
      `* Endpoint: \`${endpoint}\``,
      `* Chain Tip: **${result.height}**`,
      `* Network: **${result.network}**`,
      `* latencyMs: \`${result.grpc?.latencyMs}\``,
      `* donationAddress: \`${result.donationAddress}\``,
      `* Timestamp: \`${result.serverTime}\``,
    ];

    await i.editReply(lines.join("\n"));
  } catch (err: any) {
    await i.editReply(`❌ Unexpected error: \`${err.message ?? err}\``);
  }
}
