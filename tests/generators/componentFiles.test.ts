import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildComponentFiles } from "../../src/generators/componentFiles.js";
import { buildModuleNames } from "../../src/core/naming.js";
import { DEFAULT_CONFIG } from "../../src/constants/constants.js";
import type { RxarchConfig } from "../../src/types/types.js";

const dir = path.join("project", "src", "components", "button");
const names = buildModuleNames("button");
const config = (o: Partial<RxarchConfig> = {}): RxarchConfig => ({
  ...DEFAULT_CONFIG,
  ...o,
});
const bases = (f: { filePath: string }[]) =>
  f.map((x) => path.basename(x.filePath));

describe("buildComponentFiles", () => {
  it("generates types, component and css module for TS react", () => {
    const files = buildComponentFiles(dir, names, config());
    expect(bases(files)).toEqual([
      "types.ts",
      "Button.tsx",
      "button.module.css",
    ]);
    const c = files.find((f) => f.filePath.endsWith("Button.tsx"))!;
    expect(c.content).toContain("className={styles.container}");
    expect(c.content).toContain("import type { ButtonProps } from './types';");
    expect(c.content).not.toContain(".js'");
  });
  it("omits types for JS", () => {
    expect(
      bases(buildComponentFiles(dir, names, config({ language: "js" }))),
    ).toEqual(["Button.jsx", "button.module.css"]);
  });
  it("no css in tailwind, honours --no-css", () => {
    expect(
      bases(buildComponentFiles(dir, names, config({ styles: "tailwind" }))),
    ).not.toContain("button.module.css");
    expect(
      bases(buildComponentFiles(dir, names, config(), { noCss: true })),
    ).not.toContain("button.module.css");
  });
  it("react-native uses StyleSheet and never emits css", () => {
    const files = buildComponentFiles(
      dir,
      names,
      config({ framework: "react-native" }),
      { css: true },
    );
    expect(bases(files)).toEqual(["types.ts", "Button.tsx"]);
    expect(
      files.find((f) => f.filePath.endsWith("Button.tsx"))!.content,
    ).toContain("StyleSheet.create");
  });
});
