import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  Framework,
  Language,
  RxarchConfig,
  StyleMode,
} from "../types/types.js";

import { CONFIG_FILE_NAME, DEFAULT_CONFIG } from "../constants/constants.js";
import { pathOrFileExists } from "../io/pathExists.js";
import { detectFramework, detectLanguage } from "./detection.js";

/**
 * Creates a configuration file in the specified root directory.
 * @param rootDir - The root directory of the project.
 * @param options - Optional configuration options.
 * @returns The path to the created configuration file.
 */
export async function createConfigFile(
  rootDir: string,
  options: { force?: boolean } = {},
): Promise<string> {
  const configPath = path.join(rootDir, CONFIG_FILE_NAME);
  const exists = await pathOrFileExists(configPath);

  if (exists && !options.force) {
    throw new Error(
      `${CONFIG_FILE_NAME} already exists in this directory. Use --force to overwrite.`,
    );
  }

  const framework = await detectFramework(rootDir);
  const language = await detectLanguage(rootDir);
  const styles: StyleMode =
    framework === "react-native" ? "none" : DEFAULT_CONFIG.styles;
  const config: RxarchConfig = {
    ...DEFAULT_CONFIG,
    framework,
    language,
    styles,
  };

  const content = JSON.stringify(config, null, 2) + "\n";
  await writeFile(configPath, content, "utf8");
  return configPath;
}

/**
 * Loads the configuration file from the specified root directory.
 * @param rootDir - The root directory of the project.
 * @returns The loaded configuration object.
 */
export async function loadConfig(rootDir: string): Promise<RxarchConfig> {
  const configPath = path.join(rootDir, CONFIG_FILE_NAME);
  const exists = await pathOrFileExists(configPath);

  if (!exists) {
    const framework = await detectFramework(rootDir);
    const language = await detectLanguage(rootDir);
    const styles: StyleMode =
      framework === "react-native" ? "none" : DEFAULT_CONFIG.styles;
    return {
      ...DEFAULT_CONFIG,
      framework,
      language,
      styles,
    };
  }

  const raw = await readFile(configPath, "utf8");
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`${CONFIG_FILE_NAME} contains invalid JSON.`);
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error(
      `${CONFIG_FILE_NAME} needs to contain a valid JSON object.`,
    );
  }

  const obj = parsed as Partial<RxarchConfig>;

  const baseDir =
    typeof obj.baseDir === "string" && obj.baseDir.trim() !== ""
      ? obj.baseDir.trim()
      : DEFAULT_CONFIG.baseDir;

  const componentsDir =
    typeof obj.componentsDir === "string" && obj.componentsDir.trim() !== ""
      ? obj.componentsDir.trim()
      : DEFAULT_CONFIG.componentsDir;

  const framework: Framework =
    obj.framework === "nextjs" ||
    obj.framework === "react-native" ||
    obj.framework === "react"
      ? obj.framework
      : DEFAULT_CONFIG.framework;

  const language: Language =
    obj.language === "js" || obj.language === "ts"
      ? obj.language
      : DEFAULT_CONFIG.language;

  const styles: StyleMode =
    obj.styles === "tailwind" || obj.styles === "none" || obj.styles === "css"
      ? obj.styles
      : DEFAULT_CONFIG.styles;

  return {
    baseDir,
    componentsDir,
    framework,
    language,
    styles,
  };
}

/**
 * Resolves the base directory for modules based on the configuration.
 * @param rootDir - The root directory of the project.
 * @param config - The configuration object.
 * @returns The resolved base directory for modules.
 */
export async function resolveModulesDir(
  rootDir: string,
  config: RxarchConfig,
): Promise<string> {
  const configPath = path.join(rootDir, CONFIG_FILE_NAME);

  if (await pathOrFileExists(configPath)) {
    return path.join(rootDir, config.baseDir);
  }

  if (await pathOrFileExists(path.join(rootDir, "src"))) {
    return path.join(rootDir, "src", "modules");
  }

  if (
    config.framework !== "react-native" &&
    (await pathOrFileExists(path.join(rootDir, "app")))
  ) {
    return path.join(rootDir, "app", "modules");
  }

  return path.join(rootDir, "modules");
}

/**
 * Resolves the base directory for components based on the configuration.
 * @param rootDir - The root directory of the project.
 * @param config - The configuration object.
 * @returns The resolved base directory for components.
 */
export async function resolveComponentsDir(
  rootDir: string,
  config: RxarchConfig,
): Promise<string> {
  const configPath = path.join(rootDir, CONFIG_FILE_NAME);

  if (await pathOrFileExists(configPath)) {
    return path.join(rootDir, config.componentsDir);
  }

  if (await pathOrFileExists(path.join(rootDir, "src"))) {
    return path.join(rootDir, "src", "components");
  }

  if (
    config.framework !== "react-native" &&
    (await pathOrFileExists(path.join(rootDir, "app")))
  ) {
    return path.join(rootDir, "app", "components");
  }

  return path.join(rootDir, "components");
}
