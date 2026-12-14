import { describe, expect, it } from "vitest";
import { buildModuleNames, splitWords } from "../../src/core/naming.js";

describe("splitWords", () => {
  it("splits camelCase and PascalCase", () => {
    expect(splitWords("userProfile")).toEqual(["user", "profile"]);
    expect(splitWords("UserProfile")).toEqual(["user", "profile"]);
  });
  it("splits on spaces, dashes and underscores", () => {
    expect(splitWords("user-profile_card item")).toEqual([
      "user",
      "profile",
      "card",
      "item",
    ]);
  });
  it("returns an empty array for punctuation-only input", () => {
    expect(splitWords("!!!")).toEqual([]);
  });
  it("strips diacritics before splitting", () => {
    expect(splitWords("données")).toEqual(["donnees"]);
  });
});

describe("buildModuleNames", () => {
  it("builds kebab, pascal and camel from a single word", () => {
    expect(buildModuleNames("auth")).toEqual({
      raw: "auth",
      kebabCase: "auth",
      pascalCase: "Auth",
      camelCase: "auth",
    });
  });
  it("handles multi-word and camelCase input", () => {
    const a = buildModuleNames("user profile");
    expect([a.kebabCase, a.pascalCase, a.camelCase]).toEqual([
      "user-profile",
      "UserProfile",
      "userProfile",
    ]);
    expect(buildModuleNames("userProfile").kebabCase).toBe("user-profile");
  });
  it("throws on invalid input", () => {
    expect(() => buildModuleNames("   ")).toThrow("Module name is invalid.");
    expect(() => buildModuleNames("!!!")).toThrow("Module name is invalid.");
  });
  it("rejects names starting with a digit", () => {
    expect(() => buildModuleNames("2fa")).toThrow(/must start with a letter/);
    expect(() => buildModuleNames("2fa")).toThrow(/2fa/);
  });
});
