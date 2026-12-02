# www-websites

Code for [www.bitdefender.com](https://www.bitdefender.com/), built on Adobe Edge Delivery Services. Pages are authored as Word documents in SharePoint (see `fstab.yaml`). This repository holds the blocks, scripts and styles that render them.

## Environments

- Preview: https://main--www-websites--bitdefender.aem.page/
- Live: https://main--www-websites--bitdefender.aem.live/
- Production: https://www.bitdefender.com/
- Any branch: `https://{branch}--www-websites--bitdefender.aem.page/`

## Setup

1. Install Node 24. The exact version is pinned under `volta` in `package.json`.
2. Install the dependencies:

   ```sh
   npm install
   ```

3. Install the AEM CLI globally:

   ```sh
   npm install -g @adobe/aem-cli
   ```

## Local development

```sh
npm run dev
```

This builds `_src/`, rebuilds it as `src/` changes, and serves the site at http://localhost:3000 with your local code and previewed content. Flags for `aem up` go after a second `--`, for example `npm run dev -- -- --port 3001`. Restart it after adding a file, because the watcher doesn't pick up new files.

## Where the code lives

- `src/blocks/`, `src/scripts/`, `src/styles/`: edit these.
- `_src/`: generated from `src/` by `npm run build` (see `vite.config.mjs`). It is what gets served. Don't edit it. The pre-commit hook rebuilds it, and CI fails if it doesn't match a rebuild.
- `tools/`: the sitemap generator, Sidekick config and other utilities.

## Checks

```sh
npm run lint          # ESLint, plus stylelint on block CSS
npm run lint:css:fix  # fix what stylelint can fix on its own
npm test              # vitest, tests in src/tests/
```

CI runs lint and tests on every pull request to `main`.

## Pull requests

- Include a test URL in the description: `https://<branch>--www-websites--bitdefender.aem.page/{path}`. Write `<branch>` literally; a workflow replaces it with the branch name. PRs without one are rejected.
- Merging to `main` ships the code. Content is published separately.

## For AI coding agents

See [AGENTS.md](AGENTS.md).
