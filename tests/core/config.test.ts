import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { RxarchConfig } from "../../src/types/types.js";
import {
  createConfigFile,
  loadConfig,
  resolveComponentsDir,
  resolveModulesDir,
} from "../../src/core/config.js";
import {
  CONFIG_FILE_NAME,
  DEFAULT_CONFIG,
} from "../../src/constants/constants.js";

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "rxarch-config-"));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("createConfigFile", () => {
  it("creates a config file with detected defaults", async () => {
    const configPath = await createConfigFile(dir);
    expect(configPath).toBe(path.join(dir, CONFIG_FILE_NAME));
    const raw = JSON.parse(await readFile(configPath, "utf8"));
    expect(raw.framework).toBe("react");
    expect(raw.language).toBe("ts");
    expect(raw.styles).toBe("css");
  });

  it("throws when the file already exists and force is not set", async () => {
    await createConfigFile(dir);
    await expect(createConfigFile(dir)).rejects.toThrow(/already exists/);
  });

  it("overwrites when force is set", async () => {
    await createConfigFile(dir);
    await expect(createConfigFile(dir, { force: true })).resolves.toBe(
      path.join(dir, CONFIG_FILE_NAME),
    );
  });

  it("forces styles to none for react-native projects", async () => {
    await writeFile(
      path.join(dir, "package.json"),
      JSON.stringify({ dependencies: { "react-native": "0.0.0" } }),
    );
    const configPath = await createConfigFile(dir);
    const raw = JSON.parse(await readFile(configPath, "utf8"));
    expect(raw.framework).toBe("react-native");
    expect(raw.styles).toBe("none");
  });
});

describe("loadConfig", () => {
  it("returns defaults when no config file exists", async () => {
    await expect(loadConfig(dir)).resolves.toEqual(DEFAULT_CONFIG);
  });

  it("auto-detects react-native without a config file", async () => {
    await writeFile(
      path.join(dir, "package.json"),
      JSON.stringify({ dependencies: { "react-native": "0.0.0" } }),
    );
    const config = await loadConfig(dir);
    expect(config.framework).toBe("react-native");
    expect(config.styles).toBe("none");
  });

  it("throws on invalid JSON", async () => {
    await writeFile(path.join(dir, CONFIG_FILE_NAME), "{not json");
    await expect(loadConfig(dir)).rejects.toThrow(/invalid JSON/);
  });

  it("falls back to default baseDir when it is missing", async () => {
    await writeFile(
      path.join(dir, CONFIG_FILE_NAME),
      JSON.stringify({ framework: "react" }),
    );
    const config = await loadConfig(dir);
    expect(config.baseDir).toBe(DEFAULT_CONFIG.baseDir);
  });

  it("falls back to default baseDir when it is empty", async () => {
    await writeFile(
      path.join(dir, CONFIG_FILE_NAME),
      JSON.stringify({ baseDir: "   " }),
    );
    const config = await loadConfig(dir);
    expect(config.baseDir).toBe(DEFAULT_CONFIG.baseDir);
  });

  it("falls back to defaults for invalid field values", async () => {
    await writeFile(
      path.join(dir, CONFIG_FILE_NAME),
      JSON.stringify({
        baseDir: "src/modules",
        framework: "unknown",
        language: "coffee",
        styles: "ys",
      }),
    );
    const config = await loadConfig(dir);
    expect(config.framework).toBe("react");
    expect(config.language).toBe("ts");
    expect(config.styles).toBe("css");
  });
});

describe("resolveModulesDir", () => {
  it("uses baseDir when a config file exists", async () => {
    await writeFile(
      path.join(dir, CONFIG_FILE_NAME),
      JSON.stringify(DEFAULT_CONFIG),
    );
    await expect(resolveModulesDir(dir, DEFAULT_CONFIG)).resolves.toBe(
      path.join(dir, "src", "modules"),
    );
  });

  it("falls back to src/modules when src exists", async () => {
    await mkdir(path.join(dir, "src"));
    await expect(resolveModulesDir(dir, DEFAULT_CONFIG)).resolves.toBe(
      path.join(dir, "src", "modules"),
    );
  });

  it("falls back to app/modules when app exists", async () => {
    await mkdir(path.join(dir, "app"));
    await expect(resolveModulesDir(dir, DEFAULT_CONFIG)).resolves.toBe(
      path.join(dir, "app", "modules"),
    );
  });

  it("falls back to modules when nothing exists", async () => {
    await expect(resolveModulesDir(dir, DEFAULT_CONFIG)).resolves.toBe(
      path.join(dir, "modules"),
    );
  });

  it("never uses app/ for react-native", async () => {
    await mkdir(path.join(dir, "app"));
    const rn = { ...DEFAULT_CONFIG, framework: "react-native" as const };
    await expect(resolveModulesDir(dir, rn)).resolves.toBe(
      path.join(dir, "modules"),
    );
  });

  it("never uses app/ for nextjs", async () => {
    await mkdir(path.join(dir, "app"));
    const next = { ...DEFAULT_CONFIG, framework: "nextjs" as const };
    await expect(resolveModulesDir(dir, next)).resolves.toBe(
      path.join(dir, "modules"),
    );
  });
});

describe("resolveComponentsDir", () => {
  it("falls back to components when nothing exists", async () => {
    await expect(resolveComponentsDir(dir, DEFAULT_CONFIG)).resolves.toBe(
      path.join(dir, "components"),
    );
  });

  it("never uses app/ for react-native", async () => {
    await mkdir(path.join(dir, "app"));
    const rn = { ...DEFAULT_CONFIG, framework: "react-native" as const };
    await expect(resolveComponentsDir(dir, rn)).resolves.toBe(
      path.join(dir, "components"),
    );
  });

  it("never uses app/ for nextjs", async () => {
    await mkdir(path.join(dir, "app"));
    const next = { ...DEFAULT_CONFIG, framework: "nextjs" as const };
    await expect(resolveComponentsDir(dir, next)).resolves.toBe(
      path.join(dir, "components"),
    );
  });
});
