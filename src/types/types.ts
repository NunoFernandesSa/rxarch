export interface ModuleNames {
  raw: string;
  kebabCase: string;
  pascalCase: string;
  camelCase: string;
}

export interface GeneratedFile {
  filePath: string;
  content: string;
}

export interface WriteOptions {
  dryRun?: boolean;
  force?: boolean;
}

export type Framework = "react" | "nextjs" | "react-native";
export type Language = "ts" | "js";
export type StyleMode = "css" | "tailwind" | "none";

export interface RxarchConfig {
  baseDir: string;
  componentsDir: string;
  framework: Framework;
  language: Language;
  styles: StyleMode;
}

export interface CssFlagOptions {
  css?: boolean;
  noCss?: boolean;
}

export interface ModuleBuildOptions {
  css?: boolean;
  noCss?: boolean;
}
