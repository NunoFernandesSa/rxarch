import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildModuleFiles } from "../../src/generators/moduleFiles.js";
import { buildModuleNames } from "../../src/core/naming.js";
import { DEFAULT_CONFIG } from "../../src/constants/constants.js";
import type { RxarchConfig } from "../../src/types/types.js";

const dir = path.join("project", "src", "modules");
const names = buildModuleNames("user profile");
const config = (o: Partial<RxarchConfig> = {}): RxarchConfig => ({
  ...DEFAULT_CONFIG,
  ...o,
});
const rel = (f: { filePath: string }[]) =>
  f.map((x) => path.relative(dir, x.filePath).split(path.sep).join("/"));

describe("buildModuleFiles", () => {
  it("scaffolds the full TS react module", () => {
    expect(rel(buildModuleFiles(dir, names, config()))).toEqual([
      "user-profile/types/user-profile.types.ts",
      "user-profile/services/userProfile.service.ts",
      "user-profile/hooks/useUserProfile.ts",
      "user-profile/styles/user-profile.module.css",
      "user-profile/components/UserProfile.tsx",
      "user-profile/index.ts",
    ]);
  });
  it("writes extensionless specifiers in the index entry point", () => {
    const index = buildModuleFiles(dir, names, config()).find((f) =>
      f.filePath.endsWith("index.ts"),
    )!;
    expect(index.content).toContain(
      "export { UserProfile } from './components/UserProfile';",
    );
    expect(index.content).toContain(
      "export { useUserProfile } from './hooks/useUserProfile';",
    );
    expect(index.content).not.toContain(".js'");
  });
  it("adds 'use client' to the hook for Next.js only", () => {
    const hook = (c: RxarchConfig) =>
      buildModuleFiles(dir, names, c).find((f) =>
        f.filePath.endsWith("useUserProfile.ts"),
      )!.content;
    expect(hook(config({ framework: "nextjs" }))).toContain("'use client';");
    expect(hook(config())).not.toContain("use client");
  });
  it("omits types and type exports for JS", () => {
    const files = buildModuleFiles(dir, names, config({ language: "js" }));
    expect(rel(files)).not.toContain(
      "user-profile/types/user-profile.types.ts",
    );
    expect(
      files.find((f) => f.filePath.endsWith("index.js"))!.content,
    ).not.toContain("export type");
  });
  it("no css in tailwind/none, react-native uses StyleSheet", () => {
    for (const styles of ["tailwind", "none"] as const) {
      expect(
        rel(buildModuleFiles(dir, names, config({ styles }))),
      ).not.toContain("user-profile/styles/user-profile.module.css");
    }
    const rn = buildModuleFiles(
      dir,
      names,
      config({ framework: "react-native" }),
      { css: true },
    );
    expect(rel(rn)).not.toContain(
      "user-profile/styles/user-profile.module.css",
    );
    expect(
      rn.find((f) => path.basename(f.filePath) === "UserProfile.tsx")!.content,
    ).toContain("StyleSheet.create");
  });
});
