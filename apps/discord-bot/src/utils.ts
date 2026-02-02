export function validateEnvToken(key: string) {
  const key_ = process.env[key];

  if (!key_ || key_ === undefined) {
    throw Error(`Confirm the .env file has the ${key} key set`);
  }

  return key_;
}
