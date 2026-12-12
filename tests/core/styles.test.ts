import { describe, expect, it } from "vitest";
import { shouldGenerateCss } from "../../src/core/styles.js";
import { DEFAULT_CONFIG } from "../../src/constants/constants.js";
import type { RxarchConfig } from "../../src/types/types.js";

const config = (o: Partial<RxarchConfig> = {}): RxarchConfig => ({
  ...DEFAULT_CONFIG,
  ...o,
});

describe("shouldGenerateCss", () => {
  it("true for css by default, false for tailwind/none", () => {
    expect(shouldGenerateCss(config())).toBe(true);
    expect(shouldGenerateCss(config({ styles: "tailwind" }))).toBe(false);
    expect(shouldGenerateCss(config({ styles: "none" }))).toBe(false);
  });
  it("--no-css wins over config, --css forces", () => {
    expect(shouldGenerateCss(config({ styles: "css" }), { noCss: true })).toBe(
      false,
    );
    expect(
      shouldGenerateCss(config({ styles: "tailwind" }), { css: true }),
    ).toBe(true);
  });
  it("never generates css for react-native", () => {
    expect(
      shouldGenerateCss(config({ framework: "react-native" }), { css: true }),
    ).toBe(false);
  });
});
