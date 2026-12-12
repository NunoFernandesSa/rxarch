import { ModuleNames } from "../types/types.js";
import { splitWords } from "../utils/utils.js";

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
