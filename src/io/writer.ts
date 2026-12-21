import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { GeneratedFile, WriteOptions } from "../types/types.js";
import { pathOrFileExists } from "./pathExists.js";

interface TreeNode {
  dirs: Map<string, TreeNode>;
  files: string[];
}

function compareStrings(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/**
 * Renders generated files as a compact directory tree, relative to `cwd`,
 * grouping directories before files and showing the shared root directory.
 * @param files - The generated files to render.
 * @param cwd - The base directory used to compute relative paths.
 * @returns The rendered tree, or an empty string when there are no files.
 */
export function formatFileTree(files: GeneratedFile[], cwd: string): string {
  if (files.length === 0) return "";

  const relatives = files.map((file) =>
    path.relative(cwd, file.filePath).split(path.sep),
  );

  let common = relatives[0].slice(0, -1);
  for (const parts of relatives) {
    const dirs = parts.slice(0, -1);
    let i = 0;
    while (i < common.length && i < dirs.length && common[i] === dirs[i])
      i += 1;
    common = common.slice(0, i);
  }

  const root: TreeNode = { dirs: new Map(), files: [] };
  for (const parts of relatives) {
    let node = root;
    for (let i = common.length; i < parts.length - 1; i += 1) {
      const dir = parts[i];
      if (!node.dirs.has(dir))
        node.dirs.set(dir, { dirs: new Map(), files: [] });
      node = node.dirs.get(dir)!;
    }
    node.files.push(parts[parts.length - 1]);
  }

  const lines: string[] = [common.length > 0 ? `${common.join("/")}/` : "./"];

  const render = (node: TreeNode, prefix: string): void => {
    const entries: { name: string; node?: TreeNode }[] = [
      ...[...node.dirs.keys()].sort(compareStrings).map((name) => ({
        name,
        node: node.dirs.get(name)!,
      })),
      ...[...node.files].sort(compareStrings).map((name) => ({ name })),
    ];
    entries.forEach((entry, index) => {
      const last = index === entries.length - 1;
      const branch = last ? "└── " : "├── ";
      if (entry.node) {
        lines.push(`${prefix}${branch}${entry.name}/`);
        render(entry.node, `${prefix}${last ? "    " : "│   "}`);
      } else {
        lines.push(`${prefix}${branch}${entry.name}`);
      }
    });
  };
  render(root, "");

  return lines.join("\n");
}

/**
 * Writes generated files to disk.
 * Skips existing files unless `force` is set. Files are rendered as a
 * directory tree for both normal runs and `dryRun` previews.
 */
async function countExisting(files: GeneratedFile[]): Promise<number> {
  let count = 0;
  for (const file of files) {
    if (await pathOrFileExists(file.filePath)) count += 1;
  }
  return count;
}

export async function writeModuleFiles(
  files: GeneratedFile[],
  options: WriteOptions,
): Promise<void> {
  console.log(formatFileTree(files, process.cwd()));

  if (options.dryRun) {
    const existing = await countExisting(files);
    const hint =
      existing > 0
        ? ` (${existing} file(s) already exist, use --force to overwrite)`
        : "";
    console.log(`\n[dry-run] No files were written.${hint}`);
    return;
  }

  let created = 0;
  let overwritten = 0;
  let skipped = 0;

  for (const file of files) {
    const exists = await pathOrFileExists(file.filePath);

    if (exists && !options.force) {
      skipped += 1;
      continue;
    }

    await mkdir(path.dirname(file.filePath), { recursive: true });
    await writeFile(file.filePath, file.content, "utf8");
    if (exists) overwritten += 1;
    else created += 1;
  }

  const parts: string[] = [];
  if (created > 0) parts.push(`Created ${created} file(s)`);
  if (overwritten > 0) parts.push(`Overwritten ${overwritten} file(s)`);
  if (skipped > 0) parts.push(`skipped ${skipped} (already exist)`);
  if (parts.length > 0) console.log(`\n${parts.join(", ")}.`);
}
