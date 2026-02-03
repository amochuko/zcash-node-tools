import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { MonitorRegistry } from "../monitor-registry";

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


  };
}
