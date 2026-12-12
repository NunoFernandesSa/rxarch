import { access, readFile } from "node:fs/promises";
import { CssFlagOptions, Framework, Language, RxarchConfig } from "../types/types.js";
import { DEFAULT_CONFIG } from "../constants/constants.js";
import path from "node:path";

/**
 * Checks if a path or file exists.
 * @param targetPath - The path to check.
 * @returns A promise that resolves to a boolean value indicating if the path or file exists.
 */
export async function pathOrFileExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Handles errors by logging them to the console and exiting the process with a non-zero code.
 * @param error - The error object to handle.
 */
export function handleError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error : ${message}`);
  process.exitCode = 1;
}

/**
 * Determines if CSS should be generated for a module or component.
 * React Native never uses CSS files (it relies on StyleSheet.create).
 * @param config - The RxarchConfig object.
 * @param flags - The CSS flag options.
 * @returns A boolean value indicating if CSS should be generated.
 */
export function shouldGenerateCss(
  config: RxarchConfig,
  flags: CssFlagOptions = {},
): boolean {
  if (config.framework === "react-native") {
    return false;
  }

  if (flags.noCss) {
    return false;
  }

  if (flags.css) {
    return true;
  }
  return config.styles !== "tailwind" && config.styles !== "none";
}

/**
 * Detects the framework used in the project.
 * @param rootDir - The root directory of the project.
 * @returns A promise that resolves to the detected framework.
 */
export async function detectFramework(rootDir: string): Promise<Framework> {
  const pkgPath = path.join(rootDir, "package.json");

  if (!(await pathOrFileExists(pkgPath))) {
    return DEFAULT_CONFIG.framework;
  }

  let parsed: {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };

  try {
    parsed = JSON.parse(await readFile(pkgPath, "utf8"));
  } catch {
    return DEFAULT_CONFIG.framework;
  }

  const deps = {
    ...(parsed.dependencies ?? {}),
    ...(parsed.devDependencies ?? {}),
  };

  if ("react-native" in deps || "expo" in deps) {
    return "react-native";
  }
  if ("next" in deps) {
    return "nextjs";
  }
  if ("react" in deps) {
    return "react";
  }

  return DEFAULT_CONFIG.framework;
}

/**
 * Detects the language (TypeScript or JavaScript) used in the project.
 * A tsconfig.json or a "typescript" dependency implies TypeScript.
 * @param rootDir - The root directory of the project.
 * @returns A promise that resolves to the detected language.
 */
export async function detectLanguage(rootDir: string): Promise<Language> {
  if (await pathOrFileExists(path.join(rootDir, "tsconfig.json"))) {
    return "ts";
  }

  const pkgPath = path.join(rootDir, "package.json");

  if (!(await pathOrFileExists(pkgPath))) {
    return DEFAULT_CONFIG.language;
  }

  let parsed: {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };

  try {
    parsed = JSON.parse(await readFile(pkgPath, "utf8"));
  } catch {
    return DEFAULT_CONFIG.language;
  }

  const deps = {
    ...(parsed.dependencies ?? {}),
    ...(parsed.devDependencies ?? {}),
  };

  if ("typescript" in deps) {
    return "ts";
  }

  return "js";
}

/**
 * Provides helper functions to convert between case styles, validate identifiers,
 * and generate standardized names for modules, layers, and architectural components.
 * @description Core utilities for consistent architecture-aware naming conventions.
 */
export function splitWords(input: string): string[] {
  return input
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2") // split camelCase / PascalCase words
    .replace(/[^a-zA-Z0-9]+/g, " ") // delete all non alpha numeric characters
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}
