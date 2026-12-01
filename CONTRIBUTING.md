# Contributing

## Setup

```sh
fnm use   # or nvm use: Node 26, from .nvmrc
npm ci
npm run build
npm run demo   # the demo app (apps/demo) on the Vite dev server
```

## Making a change

1. Branch from `master` as `feature/`, `bugfix/`, `hotfix/` or `chore/` plus a lowercase,
   hyphenated description (`feature/42-date-range-input`). Title the PR as a Conventional Commits
   header, e.g. `feat(react): add DateRangeInput` (standard 2.4). CI's PR Labels check fails a PR
   that breaks either rule.
2. Make the change with tests in `packages/react/src/tests/`, mirroring `src/` (the `test` skill).
3. If it changes `@kosmeo-ui/react`, add a version plan: `npm run version-plan`, and commit the
   file it writes in `.nx/version-plans/`. A breaking change is `major`.
4. Run the checks CI runs:

   ```sh
   npm run format && npm run sort-imports && npm run lint && npm run check \
     && npm run license:check && npm run build && npm run test:unit && npm run test:types \
     && npm run pack:check && npm run readme:check
   ```

5. Open a pull request using the template. It is squash-merged once CI passes and a code owner
   approves.

## Releasing

After a PR with version plans merges, CI opens (or updates) a `release/version-bump` PR that
applies them: new versions in each `package.json` and a `CHANGELOG.md` per package. Merging that
PR runs `publish.yml`, which publishes every version npm doesn't have yet, with provenance through
npm trusted publishing, and tags it `<package>@<version>`. The same workflow can be started by hand
(Actions → Publish → Run workflow) to retry a release that failed part-way.

## Logos

`assets/` holds the banner, the mark (SVG, plus PNG at 256 and 512 px for npm and GitHub avatars)
and a favicon SVG drawn with heavier lines for 16–32 px. They're generated, not drawn, so edit the
generator rather than the files.

## License

By submitting a contribution you agree that it is licensed under the Apache License 2.0, as
section 5 of the license provides.
