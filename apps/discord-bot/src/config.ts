import dotEnv from "dotenv";
import { validateEnvToken } from "./utils";

dotEnv.config();

export const appConfig = {
  DISCORD_TOKEN: validateEnvToken("DISCORD_TOKEN"),
  DISCORD_CLIENT_ID: validateEnvToken("DISCORD_CLIENT_ID"),
  DISCORD_GUILD_ID: validateEnvToken("DISCORD_GUILD_ID"),
};
