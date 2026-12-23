# Eric Jun Locop | Software Consultant & Technical Lead

[View the portfolio](https://ejlocop.github.io/) · [Nuxt source](https://github.com/ejlocop/ejlocop.github.io/tree/main)

The portfolio uses Nuxt 4, Vue 3 and TypeScript. GitHub Actions builds and publishes the site from `main`.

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

Push source changes to `main` to publish. The [Publish portfolio workflow](https://github.com/ejlocop/ejlocop.github.io/actions/workflows/pages.yml) checks types, generates the static files in `.output/public/`, and deploys them to GitHub Pages. You can also run the workflow manually from the Actions tab.
