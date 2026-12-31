# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project overview

**kosmeo-ui** is the monorepo of VIVO's UI packages, published under the `@kosmeo-ui` npm scope.
It publishes `@kosmeo-ui/react` (`packages/react`), the React component library that every VIVO
service UI is built from (standards 6.3), and `@kosmeo-ui/charts` (`packages/charts`), its ECharts
charts and chart panels, a package of its own so ECharts ships only to apps that draw charts. `apps/demo` is its private demo app, on mocked
data. Read [README.md](README.md) first; its _Current state_ section lists what is done and what
is not.

## Layout

| Path                        | Holds                                                                                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `packages/react/src/`       | The library; `index.ts` is its only entry, plus `styles.css`. `packages/react/CLAUDE.md` has the source layout                                         |
| `packages/charts/src/`      | The charts package; `packages/charts/CLAUDE.md` has its layout                                                                                         |
| `packages/react/src/tests/` | Unit and type tests, mirroring `src/` (not published); `README.md` there has the full testing rules                                                    |
| `apps/demo/`                | The demo app (Vite, msw mocks): `npm run demo`                                                                                                         |
| `assets/`                   | Logos, generated rather than drawn                                                                                                                     |
| `scripts/`                  | `sort-imports.ts`, `check-licenses.ts`, `check-pack.ts`, `check-readme-examples.ts`, `release-versions.ts` (shared; change them in the standards repo) |
| `.github/workflows/`        | CI, version-plan check, version-bump PR, publish, PR labels                                                                                            |
| `.nx/version-plans/`        | Pending version plans                                                                                                                                  |

## Key conventions

- This repository follows the
  [VIVO coding standards](https://github.com/vivo-us/vivo-coding-standards).
- **Skills**: `components` has the library's patterns and catalog; `ui` the demo app's; `test`,
  `dev`, `comments` and `pr-description` are the standards' shared ones.
- **Style is enforced by CI**: Prettier, import order (`npm run sort-imports`), ESLint and `tsc`.
  Types are imported with `import type`, and there is no `any`. Run Prettier before
  `sort-imports`: it can wrap an import over several lines, which changes where it sorts.
- **Every change to a published package needs a version plan** (`npm run version-plan`); a breaking
  change is `major`.
- **Tests**: Vitest + Testing Library in `packages/react/src/tests/`, named `*.unit.test.ts(x)`;
  type tests are `*.test-d.ts(x)`. The `test` skill and `packages/react/src/tests/README.md` have
  the rules.
- **ESM only.** Every package is `"type": "module"`, and relative imports are fully specified
  (`./button/index.js`): webpack, and so Next.js, rejects anything shorter in an ESM package.
  `moduleResolution: "NodeNext"` makes `tsc` enforce it.
- **`"use client";`** opens every component and hook file, for Next.js server components.
- **Every CSS class and `@keyframes` name is `k-` prefixed, and every CSS variable `--k-`**, and
  third-party markup (TipTap's `.tiptap`) is styled only under a `k-` class, so nothing leaks into
  or collides with an app's styles.
- **Zero app dependencies.** A package here never imports an app. App concerns — routing, auth,
  HTTP clients — come in as props (callbacks, an `AxiosInstance`, an `as` element).
- **Peers, not dependencies**, for anything the app must share a single copy of: `react`,
  `react-dom`, `@tanstack/react-query` (its `QueryClient` is read from context), `react-toastify`
  (its `toast` reaches only a container from the same copy); for `@kosmeo-ui/charts` also `echarts`
  and `@kosmeo-ui/react`. A package used only for types (`axios`,
  `@fortawesome/fontawesome-svg-core`) is a devDependency; `pack:check` fails on a declared
  dependency the build never imports.
- **Published files**: `dist`, `README.md`, `CHANGELOG.md`, `LICENSE` and `NOTICE`; no `src` or
  declaration maps. `publishConfig.access` is `public` (a scoped package otherwise publishes
  private). `npm run pack:check` checks the tarball after a build.
- `engines.node` is a minimum (`>=22`), so library code uses no API newer than Node 22.

## Local development

```sh
nvm use            # Node 26, from .nvmrc
npm ci
npm run build && npm run test:unit
npm run demo       # the demo app on http://localhost:5173
```

The `dev` skill lists every command and the pre-PR checks.

## What not to do

- Don't add a runtime dependency without need: it ships to every app and must pass
  `license:check`. A CC-BY or other attribution license also needs a `NOTICE` entry.
- Don't copy a component into an app or add app logic here; extend the library instead.
- Don't hard-code colors or inline styles in components; use `--k-` tokens.
- Don't edit a shared script in `scripts/`; change it in the standards repository and copy it back.
- Don't publish by hand. Releases go through the version-bump PR and `publish.yml`.
