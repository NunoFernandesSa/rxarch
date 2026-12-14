import { ModuleNames } from "../types/types.js";

/**
 * Splits an arbitrary identifier into lowercased words.
 * Handles camelCase / PascalCase and any non-alphanumeric separator.
 */
export function splitWords(input: string): string[] {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}

/**
 * Builds module names in kebab-case, PascalCase, and camelCase from a raw module name.
 * @param rawName - The raw module name to be processed.
 * @returns An object containing the module names in kebab-case, PascalCase, and camelCase.
 */
export function buildModuleNames(rawName: string): ModuleNames {
  const words = splitWords(rawName);

  if (words.length === 0) {
    throw new Error("Module name is invalid.");
  }

  if (!/^[a-zA-Z]/.test(words[0])) {
    throw new Error(
      `Module name "${rawName}" is invalid. It must start with a letter (e.g. "twoFa" instead of "2fa").`,
    );
  }

  const kebabCase = words.join("-");

  const pascalCase = words
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");

  const camelCase =
    words[0] +
    words
      .slice(1)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join("");

  return {
    raw: rawName,
    kebabCase,
    pascalCase,
    camelCase,
  };
}
