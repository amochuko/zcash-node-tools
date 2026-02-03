import { Client, GatewayIntentBits } from "discord.js";
// import { registerCommands } from "./command/indext";
import { monitorCommand } from "./command/monitor";
import { probeCommand } from "./command/probe";
import { registerCommands } from "./command/register-cmd";
import { appConfig } from "./config";
import { MonitorRegistry } from "./monitor-registry";

const registry = new MonitorRegistry();
const monitorCmd = monitorCommand(registry);

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once("clientReady", async () => {
  console.log(`Discord bot: logged in as ${client.user?.tag}`);

  await registerCommands(
    appConfig.DISCORD_CLIENT_ID,
    appConfig.DISCORD_GUILD_ID,
    appConfig.DISCORD_TOKEN,
    [monitorCmd],
  );
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "probe") {
    await probeCommand(interaction);
  }

  if (interaction.commandName === "monitor") {
    await monitorCmd.execute(interaction, client);
  }
});

client.login(appConfig.DISCORD_TOKEN).then(async () => {
  // await registerCommands();
});
