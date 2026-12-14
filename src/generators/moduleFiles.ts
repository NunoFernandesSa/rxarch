import path from "node:path";
import {
  GeneratedFile,
  ModuleBuildOptions,
  ModuleNames,
  RxarchConfig,
} from "../types/types.js";
import { shouldGenerateCss } from "../core/styles.js";

/**
 * Builds module files for a given module.
 * @param modulesDir - The directory where the module files will be created.
 * @param names - The module names in kebab-case, PascalCase, and camelCase.
 * @param config - The Rxarch configuration object.
 * @param options - The module build options.
 * @returns An array of generated module files.
 */
export function buildModuleFiles(
  modulesDir: string,
  names: ModuleNames,
  config: RxarchConfig,
  options: ModuleBuildOptions = {},
): GeneratedFile[] {
  const { kebabCase, pascalCase, camelCase } = names;
  const moduleDir = path.join(modulesDir, kebabCase);
  const hookName = `use${pascalCase}`;

  const isTs = config.language === "ts";
  const scriptExt = isTs ? "ts" : "js";
  const componentExt = isTs ? "tsx" : "jsx";
  const includeCss = shouldGenerateCss(config, {
    css: options.css,
    noCss: options.noCss,
  });

  const files: GeneratedFile[] = [];

  // 1. Types (only in TypeScript)
  if (isTs) {
    files.push({
      filePath: path.join(moduleDir, "types", `${kebabCase}.types.ts`),
      content: `export interface ${pascalCase}Props {\n  id?: string;\n}\n`,
    });
  }

  // 2. Service
  files.push({
    filePath: path.join(
      moduleDir,
      "services",
      `${camelCase}.service.${scriptExt}`,
    ),
    content: isTs
      ? `export async function fetch${pascalCase}Data(): Promise<void> {\n  // TODO: implement API call or business logic\n}\n`
      : `export async function fetch${pascalCase}Data() {\n  // TODO: implement API call or business logic\n}\n`,
  });

  // 3. Hook
  const clientDirective =
    config.framework === "nextjs" ? `'use client';\n\n` : "";
  files.push({
    filePath: path.join(moduleDir, "hooks", `${hookName}.${scriptExt}`),
    content:
      clientDirective +
      `import { useState } from 'react';\n\nexport function ${hookName}() {\n  const [loading, setLoading] = useState(false);\n\n  return { loading, setLoading };\n}\n`,
  });

  // 4. Styles CSS (if activated by config or --css, and not --no-css)
  if (includeCss) {
    files.push({
      filePath: path.join(moduleDir, "styles", `${kebabCase}.module.css`),
      content: `.container {\n  display: block;\n}\n`,
    });
  }

  // 5. Main component of the module
  const componentParams = isTs ? `{ id }: ${pascalCase}Props` : `{ id }`;
  const propsImport = isTs
    ? `import type { ${pascalCase}Props } from '../types/${kebabCase}.types';\n`
    : "";
  const cssImport = includeCss
    ? `import styles from '../styles/${kebabCase}.module.css';\n`
    : "";

  let componentContent: string;
  if (config.framework === "react-native") {
    componentContent =
      `import { StyleSheet, Text, View } from 'react-native';\n` +
      propsImport +
      `\nexport function ${pascalCase}(${componentParams}) {\n` +
      `  return (\n` +
      `    <View style={styles.container}>\n` +
      `      <Text>${pascalCase}</Text>\n` +
      `    </View>\n` +
      `  );\n` +
      `}\n\n` +
      `const styles = StyleSheet.create({\n` +
      `  container: {\n` +
      `    flex: 1,\n` +
      `  },\n` +
      `});\n`;
  } else {
    const classAttr = includeCss
      ? ` className={styles.container}`
      : config.styles === "tailwind"
        ? ` className=""`
        : "";

    componentContent =
      propsImport +
      cssImport +
      `\nexport function ${pascalCase}(${componentParams}) {\n` +
      `  return (\n` +
      `    <div${classAttr} data-id={id}>\n` +
      `      ${pascalCase}\n` +
      `    </div>\n` +
      `  );\n` +
      `}\n`;
  }

  files.push({
    filePath: path.join(
      moduleDir,
      "components",
      `${pascalCase}.${componentExt}`,
    ),
    content: componentContent,
  });

  // 6. Entry point index file
  // TS output uses extensionless specifiers (bundler resolution); plain JS keeps the real extension.
  const componentImportExt = isTs ? "" : `.${componentExt}`;
  const scriptImportExt = isTs ? "" : `.${scriptExt}`;

  const indexLines = [
    `export { ${pascalCase} } from './components/${pascalCase}${componentImportExt}';`,
    `export { ${hookName} } from './hooks/${hookName}${scriptImportExt}';`,
  ];
  if (isTs) {
    indexLines.push(
      `export type { ${pascalCase}Props } from './types/${kebabCase}.types';`,
    );
  }

  files.push({
    filePath: path.join(moduleDir, `index.${scriptExt}`),
    content: indexLines.join("\n") + "\n",
  });

  return files;
}
