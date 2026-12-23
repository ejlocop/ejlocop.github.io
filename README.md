# Eric Jun Locop | Software Consultant & Technical Lead

[View the portfolio](https://ejlocop.github.io/) · [Nuxt source](https://github.com/ejlocop/ejlocop.github.io/tree/main)

The `main` branch contains the Nuxt 4, Vue 3 and TypeScript project. GitHub Pages serves the generated static site from the root of `master`. Clone with `git clone -b main https://github.com/ejlocop/ejlocop.github.io.git` to work on the source.

## Development

Use Node.js 24 and pnpm 8.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Edit the profile, project case studies, contact links and photo captions in `app/data/portfolio.ts`. The game boards are in `app/data/puzzles.ts`. Put public images in `public/images/` and the downloadable résumé in `public/resume.pdf`.

## Build and publish

```sh
pnpm typecheck
pnpm build
pnpm generate
```

Review `.output/public/` before publishing. Commit and push source changes to `main`. Publish the contents of `.output/public/` as a new commit on `master`, including the empty `.nojekyll` file so GitHub Pages serves Nuxt’s underscore-prefixed assets. Pushing to `main` alone does not deploy the site.
