import { RxarchConfig } from "../types/types.js";

/**
 * The default configuration file name.
 */
export const CONFIG_FILE_NAME = "rxarch.config.json";

/**
 * The default configuration object.
 */
export const DEFAULT_CONFIG: RxarchConfig = {
  baseDir: "src/modules",
  componentsDir: "src/components",
  framework: "react",
  language: "ts",
  styles: "css",
};
