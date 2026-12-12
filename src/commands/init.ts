import { createConfigFile } from "../core/config.js";

export interface InitOptions {
  force?: boolean;
}

export async function runInit(
  rootDir: string,
  options: InitOptions = {},
): Promise<string> {
  const configPath = await createConfigFile(rootDir, options);
  console.log("Config file created : ", configPath);
  return configPath;
}
