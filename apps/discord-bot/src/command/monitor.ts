import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { MonitorRegistry } from "../monitor-registry";
import { startLwdMonitoring } from "../start-monitor";

export function monitorCommand(registry: MonitorRegistry) {
  return {
    data: new SlashCommandBuilder()
      .setName("monitor")
      .setDescription("Manage LWD monitoring")
      .addSubcommand((subCmd) =>
        subCmd
          .setName("add")
          .setDescription("Start monitoring an LWD endpoint")
          .addStringOption((opt) =>
            opt
              .setName("endpoint")
              .setDescription("IP_ADDRESS:PORT_NUMBER of lightwalletd")
              .setRequired(true),
          ),
      )
      .addSubcommand((subCmd) =>
        subCmd
          .setName("remove")
          .setDescription("Stop monitoring an endpoint")
          .addStringOption((opt) =>
            opt
              .setName("endpoint")
              .setDescription("IP_ADDRESS:PORT_NUMBER")
              .setRequired(true),
          ),
      )
      .addSubcommand((subCmd) =>
        subCmd.setName("list").setDescription("List monitored endpoints"),
      ),

    async execute(i: ChatInputCommandInteraction, client: any) {
      const subCmd = i.options.getSubcommand();
      const channelId = i.channelId;

      if (subCmd === "add") {
        const endpoint = i.options.getString("endpoint", true);

        if (registry.has(endpoint)) {
          return i.reply({
            content: `⚠️ Already monitoring \`${endpoint}\``,
            ephemeral: true,
          });
        }

        const monitor = startLwdMonitoring(client, channelId, endpoint);

        registry.add(endpoint, monitor);

        return i.reply(`🟢 Started monitoring \`${endpoint}\``);
      }

      if (subCmd === "remove") {
        const endpoint = i.options.getString("endpoint", true);

        if (!registry.remove(endpoint)) {
          return i.reply({
            content: `❌ No monitor found for \`${endpoint}\``,
            ephemeral: true,
          });
        }

        return i.reply(`🛑 Stopped monitoring \`${endpoint}\``);
      }

      if (subCmd === "list") {
        const endpoints = registry.list();

        return i.reply(
          endpoints.length
            ? `📡 Monitoring:\n${endpoints.map((e) => `• \`${e}\``).join("\n")}`
            : "ℹ️ No active monitors",
        );
      }
    },
  };
}
