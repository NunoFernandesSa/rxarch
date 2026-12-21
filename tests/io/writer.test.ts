import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatFileTree } from "../../src/io/writer.js";
import type { GeneratedFile } from "../../src/types/types.js";

const file = (filePath: string): GeneratedFile => ({ filePath, content: "" });

const root = path.join("project", "src", "modules");
const f = (...parts: string[]) => file(path.join(root, ...parts));

describe("formatFileTree", () => {
  it("returns an empty string when there are no files", () => {
    expect(formatFileTree([], process.cwd())).toBe("");
  });

  it("renders a module as a tree grouped under its root directory", () => {
    const tree = formatFileTree(
      [
        f("auth", "index.ts"),
        f("auth", "components", "Auth.tsx"),
        f("auth", "types", "auth.types.ts"),
        f("auth", "hooks", "useAuth.ts"),
      ],
      process.cwd(),
    );

    expect(tree).toBe(
      [
        "project/src/modules/auth/",
        "├── components/",
        "│   └── Auth.tsx",
        "├── hooks/",
        "│   └── useAuth.ts",
        "├── types/",
        "│   └── auth.types.ts",
        "└── index.ts",
      ].join("\n"),
    );
  });

  it("groups directories before files and sorts them", () => {
    const tree = formatFileTree(
      [
        f("auth", "index.ts"),
        f("auth", "styles", "auth.module.css"),
        f("auth", "components", "Auth.tsx"),
      ],
      process.cwd(),
    );

    expect(tree).toBe(
      [
        "project/src/modules/auth/",
        "├── components/",
        "│   └── Auth.tsx",
        "├── styles/",
        "│   └── auth.module.css",
        "└── index.ts",
      ].join("\n"),
    );
  });

  it("uses the parent directory as root for a single file", () => {
    const tree = formatFileTree(
      [f("auth", "components", "Auth.tsx")],
      process.cwd(),
    );

    expect(tree).toBe(
      ["project/src/modules/auth/components/", "└── Auth.tsx"].join("\n"),
    );
  });
});
