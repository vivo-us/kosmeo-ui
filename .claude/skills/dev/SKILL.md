---
name: dev
description: kosmeo-ui dev command reference. Use when installing, building, running tests, or running the pre-PR checks (format, import order, lint, types, licenses, package contents, version plan).
---

# kosmeo-ui Dev Commands

A library repository: one published package, `@kosmeo-ui/react`, in `packages/react`, and its
private demo app, `@kosmeo-ui/demo`, in `apps/demo` (Vite, on mocked data). No services, no
database, no Docker. There is no project CLI.

Everything is a root npm script, an Nx target from a package's `project.json` or `package.json`,
Docker Compose, or Prisma run inside the service package. Commands say which directory they run
from; "root" is the repository root.

## Setup

```sh
fnm use            # or nvm use; reads .nvmrc (Node 26 for development)
npm ci
```

`engines.node` is pinned to the LTS major for a service (`26.x.x`) and a minimum for a library
(`>=22`); a library's code uses no API newer than that minimum.

## Root Scripts

Every repository has these (standards 4.2, 4.6, 7.1):

| Script                                | Runs                                                                                                |
| ------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `format` / `format:check`             | Prettier                                                                                            |
| `sort-imports` / `sort-imports:check` | `scripts/sort-imports.ts`: single-line imports longest first, then multi-line                       |
| `lint`                                | ESLint                                                                                              |
| `check`                               | `nx run-many -t check` (`tsc --noEmit` per package) and `tsc -p tsconfig.scripts.json`              |
| `license:check`                       | Production dependencies against the license allowlist                                               |
| `build`                               | `nx run-many -t build`                                                                              |
| `test:unit`                           | The `unit` test project(s)                                                                          |
| `test:types`                          | Type tests (`*.test-d.ts`) of the published packages                                                |
| `pack:check`                          | What `npm pack` would ship for each published package, its exports and dependencies (after `build`) |
| `readme:check`                        | Type-checks and runs every ` ```ts ` block in the published packages' READMEs (after `build`)       |
| `version-plan`                        | `nx release plan`: writes a file under `.nx/version-plans/`                                         |
| `demo`                                | The demo app (`apps/demo`) on the Vite dev server, port 5173                                        |
| `test`                                | Same as `test:unit`                                                                                 |

The scripts in `scripts/` are TypeScript run directly by Node (`node scripts/<name>.ts`): no
`tsx`, no build. The shared ones (`sort-imports.ts`, `check-licenses.ts`, `check-pack.ts`,
`check-readme-examples.ts`, `release-versions.ts`) are identical copies of the standards
repository's `shared/scripts/`; a change goes there first (standards 4.7). Sort specific files with
`node scripts/sort-imports.ts <path>...`.

## Nx Targets

Run with `npx nx run <project>:<target>`, or across projects with `npx nx run-many -t <target>`.

| Project            | Targets                                         |
| ------------------ | ----------------------------------------------- |
| `@kosmeo-ui/react` | `build`, `check`, `test`, `test:types`, `clean` |
| `@kosmeo-ui/demo`  | `build`, `check`, `dev`, `preview`              |

The root `test:unit` and `test:types` run the package's `test` and `test:types` targets.

## Before Creating a PR

CI runs each of these as its own step and fails on any (standards 8):

```sh
npm run format:check && npm run sort-imports:check && npm run lint && npm run check \
  && npm run license:check && npm run build && npm run test:unit && npm run test:types \
  && npm run pack:check && npm run readme:check
```

`npm run format` and `npm run sort-imports` fix what their checks report. Run the focused tests for
what you changed; CI runs the full suite.

A change to a released package needs a version plan: `npm run version-plan`, then commit the file in
`.nx/version-plans/`. A breaking change is `major`, also before 1.0. The PR description comes from
the `pr-description` skill.

Each published package needs one: here, `@kosmeo-ui/react` for a change to `packages/react`
outside `src/tests/` (CI's version-plan check says which). The demo app needs none.

## Running Tests

- Unit tests need no `.env`, database, Redis or server.
- While working, run the focused tests (one file, or a tag expression); the full suite runs in CI,
  or once at the end.
- Details: the `test` skill.

```sh
npm run test:unit                                     # root: everything
npm run test:types                                    # root: the type tests
npx vitest run src/tests/components/buttons/button    # in packages/react: one folder
npm run test:watch -w @kosmeo-ui/react                # watch mode
```

## Troubleshooting

- `pack:check` or `readme:check` says `dist/…` is missing → `npm run build` first.
- `license:check` fails on a new dependency → pick another, or get a maintainer's approval and add
  it to `license-exceptions.json` and `NOTICE`.
- An engine warning on install → use the Node version in `.nvmrc`.
- `sort-imports:check` still fails after `npm run sort-imports` → run Prettier first, then
  `sort-imports`: Prettier can wrap an import over several lines, which changes where it sorts.

## DO

- Run the CI checks before pushing
- Add a version plan for every changed released package

## DON'T

- Don't publish by hand: releases go through the version-bump PR and `publish.yml`
- Don't edit a shared script in `scripts/` here; change it in the standards repository
