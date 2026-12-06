# Nayeem Rahman

An interactive Instax-camera portfolio at [nayeem.nyc](https://nayeem.nyc), built with React and Vite.

## Development

- `npm run dev` starts the development server.
- `npm run lint` checks the code with ESLint.
- `npm run build` builds the site into `dist/`.

The GitHub Pages workflow in `.github/workflows/deploy.yml` runs lint, Knip, and `npm run build`, then deploys `dist/` on pushes to `master`.
