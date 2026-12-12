import path from "node:path";
import { loadConfig, resolveComponentsDir } from "../core/config.js";
import { buildModuleNames } from "../core/naming.js";
import { pathOrFileExists } from "../io/pathExists.js";
import { writeModuleFiles } from "../io/writer.js";
import type { WriteOptions } from "../types/types.js";
import { buildComponentFiles } from "../generators/componentFiles.js";

export interface CmpOptions extends WriteOptions {
  css?: boolean;
}

export async function runCmp(
  name: string,
  child: string | undefined,
  options: CmpOptions,
  rootDir: string,
): Promise<void> {
  const config = await loadConfig(rootDir);
  const componentsDir = await resolveComponentsDir(rootDir, config);

  const targetNames = buildModuleNames(child ?? name);
  let componentDir = path.join(componentsDir, targetNames.kebabCase);

  if (child) {
    const parentNames = buildModuleNames(name);
    const parentDir = path.join(componentsDir, parentNames.kebabCase);
    if (!(await pathOrFileExists(parentDir))) {
      throw new Error(
        `Parent component "${parentNames.pascalCase}" does not exist. Run "rxarch cmp ${parentNames.kebabCase}" first.`,
      );
    }
    componentDir = path.join(parentDir, targetNames.kebabCase);
  }

  const files = buildComponentFiles(componentDir, targetNames, config, {
    css: options.css === true,
    noCss: options.css === false,
  });
  await writeModuleFiles(files, options);
}
