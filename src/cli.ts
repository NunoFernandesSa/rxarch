#!/usr/bin/env node

import path from "node:path";
import { Command } from "commander";
import pkg from "../package.json" with { type: "json" };
import {
  createConfigFile,
  loadConfig,
  resolveComponentsDir,
  resolveModulesDir,
} from "./core/config.js";
import { buildModuleNames } from "./core/naming.js";
import { writeModuleFiles } from "./core/writer.js";
import { buildComponentFiles } from "./templates/componentFiles.js";
import { buildModuleFiles } from "./templates/moduleFiles.js";
import { handleError, pathOrFileExists } from "./utils/utils.js";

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
      const configPath = await createConfigFile(process.cwd(), options);
      console.log("Config file created : ", configPath);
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
        const names = buildModuleNames(name);
        const config = await loadConfig(process.cwd());
        const modulesDir = await resolveModulesDir(process.cwd(), config);
        const files = buildModuleFiles(modulesDir, names, config, {
          css: options.css === true,
          noCss: options.css === false,
        });
        await writeModuleFiles(files, options);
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
        const config = await loadConfig(process.cwd());
        const componentsDir = await resolveComponentsDir(process.cwd(), config);

        const targetNames = buildModuleNames(child ?? name);
        let componentDir = path.join(componentsDir, targetNames.kebabCase);

        if (child) {
          const parentNames = buildModuleNames(name);
          const parentDir = path.join(componentsDir, parentNames.kebabCase);

          if (!(await pathOrFileExists(parentDir))) {
            throw new Error(
              `Parent component "${parentNames.pascalCase}" does not exist. Run "rxarch cmp ${parentNames.kebabCase}" first.`,
            );
          }

          componentDir = path.join(parentDir, targetNames.kebabCase);
        }

        const files = buildComponentFiles(componentDir, targetNames, config, {
          css: options.css === true,
          noCss: options.css === false,
        });
        await writeModuleFiles(files, options);
      } catch (error) {
        handleError(error);
      }
    },
  );

program.parse();
