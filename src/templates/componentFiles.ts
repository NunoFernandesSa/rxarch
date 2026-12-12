import path from "node:path";
import {
  GeneratedFile,
  ModuleBuildOptions,
  ModuleNames,
  RxarchConfig,
} from "../types/types.js";
import { shouldGenerateCss } from "../utils/utils.js";

/**
 * Builds component files for a given module.
 * @param componentDir - The directory where the component files will be created.
 * @param names - The module names in kebab-case, PascalCase, and camelCase.
 * @param config - The Rxarch configuration object.
 * @param options - The module build options.
 * @returns An array of generated component files.
 */
export function buildComponentFiles(
  componentDir: string,
  names: ModuleNames,
  config: RxarchConfig,
  options: ModuleBuildOptions = {},
): GeneratedFile[] {
  const { kebabCase, pascalCase } = names;

  const isTs = config.language === "ts";
  const componentExt = isTs ? "tsx" : "jsx";
  const includeCss = shouldGenerateCss(config, {
    css: options.css,
    noCss: options.noCss,
  });

  const files: GeneratedFile[] = [];

  // 1. Types (only in TypeScript)
  if (isTs) {
    files.push({
      filePath: path.join(componentDir, "types.ts"),
      content: `export interface ${pascalCase}Props {\n  id?: string;\n}\n`,
    });
  }

  // 2. Component
  const componentParams = isTs ? `{ id }: ${pascalCase}Props` : `{ id }`;
  const propsImport = isTs
    ? `import type { ${pascalCase}Props } from './types.js';\n`
    : "";
  const cssImport = includeCss
    ? `import styles from './${kebabCase}.module.css';\n`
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
    filePath: path.join(componentDir, `${pascalCase}.${componentExt}`),
    content: componentContent,
  });

  // 3. Styles CSS (if activated by config or --css, and not --no-css)
  if (includeCss) {
    files.push({
      filePath: path.join(componentDir, `${kebabCase}.module.css`),
      content: `.container {\n  display: block;\n}\n`,
    });
  }

  return files;
}
