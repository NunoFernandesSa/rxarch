#!/usr/bin/env node

import { Command } from "commander";
import pkg from "../package.json" with { type: "json" };
import { handleError } from "./utils/errors.js";
import { runInit } from "./commands/init.js";
import { runMod } from "./commands/mod.js";
import { runCmp } from "./commands/cmp.js";

/**
 * @description Command-line interface for rxarch.
 * Provides commands to initialize, generate modules, and components.
 */
const program = new Command();

program
  .name("rxarch")
  .description(
    "CLI structured module generator for React, Next.js, and React Native",
  )
  .version(pkg.version);

/**
 * Initialize the rxarch configuration in the current project.
 */
program
  .command("init")
  .description("Initialize the rxarch configuration in the current project.")
  .option("--force", "Override the existing configuration file.")
  .action(async (options: { force?: boolean }) => {
    try {
      await runInit(process.cwd(), options);
    } catch (error) {
      handleError(error);
    }
  });

/**
 * Generate a new module.
 */
program
  .command("mod <name>")
  .description("Generate a new module.")
  .option("--dry-run", "Dry run the command, without writing to disk.")
  .option("--force", "Force the generation of the module.")
  .option("--css", "Force CSS file generation.")
  .option("--no-css", "Skip CSS file generation.")
  .addHelpText(
    "after",
    `
Examples:
  $ rxarch mod auth
  $ rxarch mod auth --dry-run
  $ rxarch mod card --css
  $ rxarch mod card --no-css
`,
  )
  .action(
    async (
      name: string,
      options: {
        dryRun?: boolean;
        force?: boolean;
        css?: boolean;
      },
    ) => {
      try {
        await runMod(name, options, process.cwd());
      } catch (error) {
        handleError(error);
      }
    },
  );

/**
 * Generate a new component, or a sub-component inside an existing component.
 */
program
  .command("cmp <name> [child]")
  .description(
    "Generate a new component, or a sub-component inside an existing component.",
  )
  .option("--dry-run", "Dry run the command, without writing to disk.")
  .option("--force", "Force the generation of the component.")
  .option("--css", "Force CSS file generation.")
  .option("--no-css", "Skip CSS file generation.")
  .addHelpText(
    "after",
    `
Examples:
  $ rxarch cmp button
  $ rxarch cmp button header
  $ rxarch cmp button --dry-run
  $ rxarch cmp button --no-css
`,
  )
  .action(
    async (
      name: string,
      child: string | undefined,
      options: {
        dryRun?: boolean;
        force?: boolean;
        css?: boolean;
      },
    ) => {
      try {
        await runCmp(name, child, options, process.cwd());
      } catch (error) {
        handleError(error);
      }
    },
  );

program.parse();
