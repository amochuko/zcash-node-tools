import { REST, Routes } from "discord.js";
import { appConfig } from "../config";

// Register `slash` command
export async function registerCommands() {
  const rest = new REST({ version: "10" }).setToken(appConfig.DISCORD_TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(
      appConfig.DISCORD_CLIENT_ID,
      appConfig.DISCORD_GUILD_ID,
    ),
    {
      body: [
        {
          name: "probe",
          description: "Probe a Zcash Lightwalletd endpoint",
          options: [
            {
              name: "endpoint",
              description: "IP_ADDRESS:PORT_NUMBER (e.g: 1.2.3.4:9067)",
              type: 3,
              required: true,
            },
          ],
        },
      ],
    },
  );
}
