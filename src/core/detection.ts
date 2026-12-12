import path from "node:path";
import { pathOrFileExists } from "../io/pathExists.js";
import { DEFAULT_CONFIG } from "../constants/constants.js";
import { readFile } from "node:fs/promises";
import { Framework, Language } from "../types/types.js";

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
