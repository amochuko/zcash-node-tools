import { probeLwd } from "@znt/lwd-probe";
import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";

export function probeCommand() {
  return {
    data: new SlashCommandBuilder()
      .setName("probe")
      .setDescription("Probe a Zcash Lightwalletd endpoint")
      .addStringOption((opts) =>
        opts
          .setName("endpoint")
          .setDescription("IP_ADDRESS:PORT_NUMBER (e.g: 1.2.3.4:9067)")
          .setRequired(true),
      ),
    execute: async (i: ChatInputCommandInteraction) => {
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
          `* LatencyMs: \`${result.grpc?.latencyMs}\``,
          `* DonationAddress: \`${result.donationAddress}\``,
          `* Timestamp: \`${result.serverTime}\``,
        ];

        await i.editReply(lines.join("\n"));
      } catch (err: any) {
        await i.editReply(`❌ Unexpected error: \`${err.message ?? err}\``);
      }
    },
  };
}
