# Ronc Art

General building and property services in Cambridge, UK.

Production domain: `ronc-art.co.uk`. The website is not yet ready for public release.

## Development

Requires Node.js 22.23.5 (see `.nvmrc`) and npm 11.19.1. The newer npm resolver avoids a known npm 10 peer dependency resolution crash.

```sh
npm install --global npm@11.19.1
npm install
npm run dev
```

Once the initial dependency lockfile is committed, use `npm ci`.

```sh
npm run validate
npm run format
npm run preview
```

## Structure

| Path | Purpose |
| --- | --- |
| `src/components` | Website layout and sections |
| `src/data` | Business information and services |
| `src/styles` | Shared design tokens and styles |
| `src/pages` | Website routes |
| `backend` | Planned contact enquiry processing |
| `infrastructure` | Planned AWS Terraform resources |
| `tests` | Automated tests |
| `docs` | Architecture, content and release requirements |
| `.github/workflows` | Automated validation and future deployments |

See [development standards](AGENTS.md) and [launch requirements](docs/compliance.md).

The initial CI run generates a lockfile artifact because the development environment could not access npm. Commit that file and switch validation to reproducible installation before merging for production. No AWS deployment workflow is active.
