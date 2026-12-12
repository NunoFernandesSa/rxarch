import { loadConfig, resolveModulesDir } from "../core/config.js";
import { buildModuleNames } from "../core/naming.js";
import { writeModuleFiles } from "../io/writer.js";
import { buildModuleFiles } from "../generators/moduleFiles.js";
import type { WriteOptions } from "../types/types.js";

export interface ModOptions extends WriteOptions {
  css?: boolean;
}

export async function runMod(
  name: string,
  options: ModOptions,
  rootDir: string,
): Promise<void> {
  const names = buildModuleNames(name);
  const config = await loadConfig(rootDir);
  const modulesDir = await resolveModulesDir(rootDir, config);
  const files = buildModuleFiles(modulesDir, names, config, {
    css: options.css === true,
    noCss: options.css === false,
  });
  await writeModuleFiles(files, options);
}
