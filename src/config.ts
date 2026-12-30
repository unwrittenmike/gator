import * as z from "zod";

import fs from "fs";
import os from "os";
import path from "path";

const FILE_NAME = ".gatorconfig.json";

const ConfigSchema = z
  .object({
    db_url: z.string(),
    current_user_name: z.string().optional(),
  })
  .transform((raw) => ({
    dbUrl: raw.db_url,
    currentUserName: raw.current_user_name,
  }));

export type Config = z.infer<typeof ConfigSchema>;

function getConfigPath(): string {
  return path.join(os.homedir(), FILE_NAME);
}

function writeConfig(config: Config): void {
  const configPath = getConfigPath();
  const raw = {
    db_url: config.dbUrl,
    current_user_name: config.currentUserName,
  };
  try {
    fs.writeFileSync(configPath, JSON.stringify(raw, null, 2));
  } catch (err) {
    throw new Error(`Could not write config file at ${configPath}`, {
      cause: err,
    });
  }
}

export function setUser(userName: string): void {
  const config = readConfig();
  writeConfig({ ...config, currentUserName: userName });
}

export function getCurrentUser(): string | undefined {
  return readConfig().currentUserName;
}

export function readConfig(): Config {
  const configPath = getConfigPath();

  let fileContents: string;
  try {
    fileContents = fs.readFileSync(configPath, { encoding: "utf8" });
  } catch (err) {
    throw new Error(`Could not read config file at ${configPath}`, {
      cause: err,
    });
  }

  let json: unknown;
  try {
    json = JSON.parse(fileContents);
  } catch (err) {
    throw new Error(`Config file at ${configPath} is not valid JSON`, {
      cause: err,
    });
  }

  const result = ConfigSchema.safeParse(json);
  if (!result.success) {
    throw new Error(
      `Invalid config in ${configPath}:\n${z.prettifyError(result.error)}`,
      { cause: result.error },
    );
  }
  return result.data;
}
