import dotEnv from "dotenv";
import { validateEnv } from "./utils";

dotEnv.config();

export const appConfig = {
  DISCORD_TOKEN: validateEnv("DISCORD_TOKEN"),
  DISCORD_CLIENT_ID: validateEnv("DISCORD_CLIENT_ID"),
  DISCORD_GUILD_ID: validateEnv("DISCORD_GUILD_ID"),
};
