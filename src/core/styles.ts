import { CssFlagOptions, RxarchConfig } from "../types/types.js";

/**
 * Determines if CSS should be generated for a module or component.
 * React Native never uses CSS files (it relies on StyleSheet.create).
 * @param config - The RxarchConfig object.
 * @param flags - The CSS flag options.
 * @returns A boolean value indicating if CSS should be generated.
 */
export function shouldGenerateCss(
  config: RxarchConfig,
  flags: CssFlagOptions = {},
): boolean {
  if (config.framework === "react-native") {
    return false;
  }

  if (flags.noCss) {
    return false;
  }

  if (flags.css) {
    return true;
  }
  return config.styles !== "tailwind" && config.styles !== "none";
}
