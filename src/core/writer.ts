import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { GeneratedFile, WriteOptions } from "../types/types.js";
import { pathOrFileExists } from "../utils/utils.js";

/**
 * Core file writer module for rxarch.
 * Provides functionality to generate and write architecture files,
 * templates, and project structure definitions to the filesystem.
 * Handles file creation, directory setup, and content formatting
 * based on parsed architecture configurations.
 */
export async function writeModuleFiles(
  files: GeneratedFile[],
  options: WriteOptions,
): Promise<void> {
  for (const file of files) {
    const exists = await pathOrFileExists(file.filePath);

    if (exists && !options.force) {
      console.log(`Ignored (already exists) : ${file.filePath}`);
      continue;
    }

    if (options.dryRun) {
      const label = exists ? "To Overwrite" : "To Create";
      console.log(`[dry-run] ${label} : ${file.filePath}`);
      continue;
    }

    await mkdir(path.dirname(file.filePath), { recursive: true });
    await writeFile(file.filePath, file.content, "utf8");
    console.log(`${exists ? "Overwritten" : "Created"} : ${file.filePath}`);
  }
}
