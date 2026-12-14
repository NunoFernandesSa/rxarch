# rxarch

[![npm version](https://img.shields.io/npm/v/rxarch.svg)](https://www.npmjs.com/package/rxarch)
[![license](https://img.shields.io/npm/l/rxarch.svg)](https://github.com/NunoFernandesSa/rxarch/blob/main/LICENSE)
[![CI](https://github.com/NunoFernandesSa/rxarch/actions/workflows/ci.yml/badge.svg)](https://github.com/NunoFernandesSa/rxarch/actions/workflows/ci.yml)
[![node](https://img.shields.io/node/v/rxarch.svg)](https://nodejs.org)

A CLI scaffolder that standardizes and speeds up file generation in **React**, **Next.js**, and **React Native** projects.

`rxarch` creates modules and components that follow consistent naming conventions, resolves paths automatically (`src/`, `app/`, or the project root), and adapts to your framework, language, and styling choices.

## Why rxarch?

- **Stop hand-writing boilerplate.** One command creates the folder, the component, the hook, the service, the types, and the barrel entry.
- **Consistent by construction.** Names are always `kebab-case` folders, `PascalCase` components, `camelCase` hooks — no more drifting conventions.
- **Framework aware.** The right output for React, Next.js, and React Native (inline `StyleSheet` instead of CSS).
- **Adopt gradually.** Run it on a new feature folder without touching the rest of your codebase.

## Features

- **Zero configuration** — auto-detects framework (react / nextjs / react-native), language (ts / js), and styling from your project.
- **Consistent naming** — generates `kebab-case` folders, `PascalCase` components, and `camelCase` hooks.
- **Feature modules** — scaffolds a full domain folder (`components/`, `hooks/`, `services/`, `types/`, `styles/`, and an `index` entry).
- **Targeted components** — generates a single component, or a sub-component nested inside an existing one.
- **Safe by default** — `--dry-run` to preview, `--force` to overwrite.

## Installation

> Requires **Node.js 22.12.0 or later**.

```bash
# Install globally
npm install -g rxarch

# Or use it on demand
npx rxarch <command>
```

## Quick start

```bash
cd my-app
rxarch init          # create rxarch.config.json (auto-detected)
rxarch mod auth      # generate the "auth" module
rxarch cmp button    # generate the "button" component
```

## Commands

### `rxarch init`

Creates `rxarch.config.json` in the current directory. The framework, language, and styling mode are detected automatically from your `package.json` and `tsconfig.json`.

```bash
rxarch init
rxarch init --force      # overwrite an existing configuration file
```

### `rxarch mod <name>`

Generates a complete feature module:

```
<baseDir>/<name>/
├── components/     # <Name>.tsx (or .jsx)
├── hooks/          # use<Name>.ts
├── services/       # <name>.service.ts
├── types/          # <name>.types.ts
├── styles/         # <name>.module.css   (only when CSS is active)
└── index.ts        # public entry point
```

```bash
rxarch mod auth
rxarch mod auth --dry-run
rxarch mod card --css
rxarch mod card --no-css
```

### `rxarch cmp <name> [child]`

Generates a component inside `<componentsDir>`:

```
<componentsDir>/<name>/
├── <Name>.tsx       # or .jsx
├── types.ts         # only for TypeScript
└── <name>.module.css  # only when CSS is active
```

Pass a second argument to nest a sub-component inside an existing component. If the parent does not exist, `rxarch` stops with an explicit error.

```bash
rxarch cmp button
rxarch cmp button header      # creates <componentsDir>/button/header/
rxarch cmp button --dry-run
rxarch cmp button --no-css
```

## Configuration

`rxarch init` writes `rxarch.config.json` at the project root. Every field has a sensible default, and missing or invalid values fall back to it.

```json
{
  "baseDir": "src/modules",
  "componentsDir": "src/components",
  "framework": "react",
  "language": "ts",
  "styles": "css"
}
```

| Field           | Values                            | Default          | Description                           |
| --------------- | --------------------------------- | ---------------- | ------------------------------------- |
| `baseDir`       | path                              | `src/modules`    | Root folder for generated modules.    |
| `componentsDir` | path                              | `src/components` | Root folder for generated components. |
| `framework`     | `react`, `nextjs`, `react-native` | `react`          | Target framework.                     |
| `language`      | `ts`, `js`                        | `ts`             | Output language.                      |
| `styles`        | `css`, `tailwind`, `none`         | `css`            | Styling strategy.                     |

Notes:

- With `styles: "tailwind"` or `"none"`, no CSS file is generated.
- React Native always uses `StyleSheet.create` inline and never generates CSS; `init` sets `styles` to `"none"` automatically for it.
- When `styles: "css"`, components use CSS Modules (`.module.css`) so class names stay scoped.

## Flags

| Flag        | Applies to           | Description                                                       |
| ----------- | -------------------- | ----------------------------------------------------------------- |
| `--dry-run` | `mod`, `cmp`         | Preview the files that would be created, without writing to disk. |
| `--force`   | `init`, `mod`, `cmp` | Overwrite existing files.                                         |
| `--css`     | `mod`, `cmp`         | Force CSS file generation.                                        |
| `--no-css`  | `mod`, `cmp`         | Skip CSS file generation.                                         |

## Development

```bash
npm install        # install dependencies
npm test           # run the test suite (Vitest)
npm run test:watch # run tests in watch mode
npm run build      # bundle the CLI into dist/
```

### Project structure

```
src/
├── cli.ts          # entry point (Commander setup)
├── commands/       # one file per command (init / mod / cmp)
├── core/           # pure business logic (config, naming, detection, styles)
├── generators/     # file factories (names + config -> GeneratedFile[])
├── io/             # filesystem side effects (path checks, writer)
├── constants/      # shared defaults
├── types/          # shared TypeScript types
└── utils/          # generic helpers
```

Dependency rule: `cli -> commands -> (core, generators, io)`. The `core` and `generators` layers are pure (no disk access), which keeps them easy to test.

## License

MIT
