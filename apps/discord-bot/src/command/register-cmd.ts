import { REST, Routes } from "discord.js";

export async function registerCommands(
  appId: string,
  guildId: string,
  token: string,
  commands: any[],
) {
  const rest = new REST({ version: "10" }).setToken(token);

  await rest.put(Routes.applicationGuildCommands(appId, guildId), {
    body: commands.map((c) => c.data.toJSON()),
  });
}
