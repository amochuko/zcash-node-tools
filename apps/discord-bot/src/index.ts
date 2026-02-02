import { Client, GatewayIntentBits } from "discord.js";
import { appConfig } from "./config";

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once("ready", () => {
  console.log(`Discord bot: logged in as ${client.user?.tag}`);
});

client.login(appConfig.DISCORD_TOKEN);
