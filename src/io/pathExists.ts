import { access } from "node:fs/promises";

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
