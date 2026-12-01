---
name: test
description: Testing patterns for kosmeo-ui — the Vitest suite (unit and type-test projects), where each test goes, published-package checks, and UI tests with Testing Library and msw. Use when writing tests, deciding where a test goes, running the suite, or debugging test failures.
paths:
  - packages/react/src/tests/**
  - packages/react/vitest.*
---

# Testing Patterns

Tests use **Vitest**. `src/tests/` mirrors `src/` in each package, so a source path tells you which
test covers it and a test's path tells you what it covers (standards 5.11, 4.6).

`@kosmeo-ui/react` (`packages/react`) is the package with tests, all `unit` and `types`, in
`packages/react/src/tests/`. The full rules (Testing Library queries, harnesses for controlled
components, data hooks against msw, hydration checks, fake timers, proving a test can fail) are in
[`packages/react/src/tests/README.md`](../../../packages/react/src/tests/README.md), with worked
examples in [`examples.md`](../../../packages/react/src/tests/examples.md) beside it. Read them
before writing a test.

## Projects

| Project | Files            | Needs                                                 |
| ------- | ---------------- | ----------------------------------------------------- |
| `unit`  | `*.unit.test.ts` | Nothing: no server, database, Redis, Tereo or network |
| `types` | `*.test-d.ts`    | (published packages) Vitest's typecheck; nothing runs |

In this repository both run in jsdom from `packages/react/vitest.config.ts`, and a file with JSX is
`.tsx` (`button.unit.test.tsx`).

## Where Does My Test Go?

Filename form: `<base>[.<aspect>][.<method>][.unit].test.ts`, `<base>` named for the source file or
router folder. A library's tests are all `.unit`: `src/parseDuration.ts` →
`src/tests/parseDuration.unit.test.ts`.

Aspects are `validation`, `permissions`, `races`, `audit`, `limits`, `errors`; a file without one
holds the main behaviour. Split by aspect only when the main file nears the cap. A test that
exercises one route belongs to that route even if it sets up state through others. `setup/`,
`support/` (`support/pure/` for helpers a `.unit` file may import) and `fixtures/` are not tests.

## Running Tests

```sh
npm run test:unit                                                        # root: the unit tests
npm run test:types                                                       # root: the type tests
npx vitest run src/tests/components/buttons/button                       # in packages/react: one folder
npm run test:watch -w @kosmeo-ui/react                                   # watch mode
```

During work, run the focused tests (the file, or a tag expression); CI runs the full suite.

## Published Packages

For each package published to npm (standards 4.6):

- **Type tests** (`src/tests/*.test-d.ts`, the `types` project) pin the public types with
  `expectTypeOf`, so a change that widens one to `any` fails.
- **README examples** are code: `npm run readme:check` type-checks every ` ```ts ` block against
  the built package and runs it.
- **Package contents**: `npm run pack:check` checks what `npm pack` would ship (no tests), the
  `exports` map, and that declared dependencies match what the build imports.

## Writing Tests

- Test through the public API (a library's `src/index.ts`, a service's HTTP routes), not private
  helpers, unless a helper has rules of its own worth pinning down.
- Table-driven cases with `it.each`; one case per behaviour.
- Assert the error class and its fields (or the error code), not only that something threw.
- No snapshots for values a reader can't check by eye.
- Name a test for the behaviour: `it("returns 404 for a project in another organization")`.

## UI and End-to-End Tests

- Vitest + Testing Library (`@testing-library/react`, `@testing-library/user-event`) in jsdom.
  Query by role and accessible name, act with `userEvent`, wait with `findBy…`/`waitFor`. Mock the
  network at the axios boundary (msw, `src/tests/support/server.ts`), never the library components.
- In this library the component tests follow the layout above, in `src/tests/`, with helpers in
  `src/tests/support/`. The demo app (`apps/demo`) runs on mocked data and has no tests or
  end-to-end suite (standards 6.6 doesn't apply to it).

## DO

- Put each test where the layout says
- Add type tests and README examples with every new public API of a published package

## DON'T

- Don't name a file after a bug or ticket, or invent an aspect
- Don't forget `.js` on relative imports in Node packages; sort imports like source files
