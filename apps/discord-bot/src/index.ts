import { Client, GatewayIntentBits } from "discord.js";
import { registerCommands } from "./command/indext";
import { probeCommand } from "./command/probe";
import { appConfig } from "./config";

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once("clientReady", () => {
  console.log(`Discord bot: logged in as ${client.user?.tag}`);
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "probe") {
    await probeCommand(interaction);
  }
});

client.login(appConfig.DISCORD_TOKEN).then(async () => {
  await registerCommands();
});
