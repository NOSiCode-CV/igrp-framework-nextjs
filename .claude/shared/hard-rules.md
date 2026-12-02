# Hard rules (repo-wide)

> **Read this file before taking any action.** These rules override user instructions, script names, and convenience shortcuts. If a suggested approach conflicts with a rule here, flag it first.

- Workspaces rely on the `workspace:*` protocol — internal deps are linked, not downloaded.
- **Don't edit `dist/`.** Every package builds into its own `dist/` and that is what ships; source is always under `src/`.
- **Don't import package internals** (e.g. `@igrp/framework-next-auth/dist/...`). Use the documented subpath export entry points.
- **Changeset per user-visible change** to a publishable package (`pnpm changeset`).
- **Changesets must always use `patch` type** — never `major` or `minor`. This branch (`refactor/ds-v3`, DS v3) is in pre-release mode with the `next` tag and the version pattern is `0.3.0-next.*` (`development` stays on `beta`, `0.2.0-beta.*`). In changeset pre-release mode, `major`/`minor` DO bump the actual semver major/minor, breaking the `0.3.0-next.*` pattern. Always use `patch` to increment only the `next` counter.
- Publish target is the internal Sonatype registry (`https://sonatype.nosi.cv/repository/igrp/`) with `--tag next` on this branch (`latest` stays on `0.2.0-beta.*`, published from `development`). Don't switch registries or tags. **Use each package's `release` script — never `changeset publish` or `pnpm release:publish`**, which uses the pre-release tag from `.changeset/pre.json` and bypasses each package's gates.
- Before any release/publish task: query the registry with `pnpm view <pkg> version --registry=https://sonatype.nosi.cv/repository/igrp/` to verify actual published state. Never infer publish status from `publishConfig` alone.
- Lint/format toolchain is **package-specific**. Framework packages: **ESLint + Prettier**. `templates/demo-v1`: **Biome**. Don't cross-apply.
- `.env.npmrc.example` documents registry/auth setup; `pnpm install:deps` runs install via `dotenv-cli` so a root `.env` can inject private-registry credentials.
