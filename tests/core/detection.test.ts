import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { detectFramework, detectLanguage } from "../../src/core/detection.js";

let dir: string;
beforeEach(async () => { dir = await mkdtemp(path.join(tmpdir(), "rxarch-detect-")); });
afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

const pkg = (deps: Record<string, string>) =>
  writeFile(path.join(dir, "package.json"), JSON.stringify({ dependencies: deps }));

describe("detectFramework", () => {
  it("defaults to react without package.json", async () => {
    expect(await detectFramework(dir)).toBe("react");
  });
  it("detects react-native, expo, next and react", async () => {
    await pkg({ "react-native": "1" }); expect(await detectFramework(dir)).toBe("react-native");
    await pkg({ expo: "1" });           expect(await detectFramework(dir)).toBe("react-native");
    await pkg({ next: "1" });           expect(await detectFramework(dir)).toBe("nextjs");
    await pkg({ react: "1" });          expect(await detectFramework(dir)).toBe("react");
  });
});

describe("detectLanguage", () => {
  it("detects ts via tsconfig.json", async () => {
    await writeFile(path.join(dir, "tsconfig.json"), "{}");
    expect(await detectLanguage(dir)).toBe("ts");
  });
  it("detects ts via typescript dep, else js", async () => {
    await pkg({ typescript: "1" }); expect(await detectLanguage(dir)).toBe("ts");
    await pkg({ react: "1" });      expect(await detectLanguage(dir)).toBe("js");
  });
});