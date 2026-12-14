# FLUX AutoUpgrade AI

A private platform for dealerships to evaluate trade-ins, compare upgrade costs and route offers for approval.

**Sprint 0 · Development setup**  
[PR #1](https://github.com/iftikhar1986/flux-autoupgrade-ai/pull/1) provides workspace definitions, a smoke test and a local PostgreSQL configuration. The portal, API, worker and AI features are planned. There is no running application yet.

[First task](https://github.com/iftikhar1986/flux-autoupgrade-ai/issues/2) · [Sprint plan](https://github.com/iftikhar1986/flux-autoupgrade-ai/blob/1b701f00ad03743479c56d7f2d67371b2f7aedb7/docs/sprint-0.md) · [All issues](https://github.com/iftikhar1986/flux-autoupgrade-ai/issues)

## First checkout

Use Git, Node.js 24 with npm, and Docker with Compose v2. The commands below use a POSIX shell. Start Docker before running the database checks.

```sh
git clone https://github.com/iftikhar1986/flux-autoupgrade-ai.git
cd flux-autoupgrade-ai
```

If [PR #1](https://github.com/iftikhar1986/flux-autoupgrade-ai/pull/1) is still open, run `git switch feature/sprint-0-foundation` to preview the setup. After it merges, use the latest `main`.

```sh
node --version
docker compose version
npm test
cp -n .env.example .env
git check-ignore .env
```

The smoke test checks that the workspaces are private and uniquely named. It requires no package installation. The last command should print `.env`. Stop if it does not.

## Start PostgreSQL

Open the local `.env` file and set `POSTGRES_PASSWORD` to a unique development password. Keep the value out of commits, screenshots and issue comments.

```sh
docker compose up -d --wait db
docker compose ps
docker compose exec db psql -U flux_local -d flux_dev -c 'SELECT 1'
```

Expect a healthy database and a single row containing `1`. This checks connectivity inside the container. API connectivity is a later task.

| Local setting | Value |
| --- | --- |
| PostgreSQL | 16 |
| Host and port | `127.0.0.1:5432` |
| Database | `flux_dev` |
| Bootstrap user | `flux_local` |

Run `docker compose down` when finished. The database volume persists. If port 5432 is busy, check for another local PostgreSQL instance. If startup fails, inspect `docker compose logs --tail 50 db` locally and redact sensitive values before sharing.

## Workspace map

| Directory | Planned responsibility |
| --- | --- |
| `apps/web` | React, TypeScript, shadcn/ui and Tailwind CSS portal with English and Arabic layouts |
| `apps/api` | Node.js and Express endpoints with tenant, branch and role checks |
| `apps/worker` | Background jobs for workflows, billing and notifications |
| `packages/database` | PostgreSQL models and migrations using Sequelize |
| `packages/contracts` | Shared API request and response types |
| `tests/unit` | Workspace checks and future unit tests |

## First assignment · FLUX-001

1. Follow the setup above from a clean checkout.
2. Review Documents 08, 09 and 14–17 from the project owner. Record missing access in [issue #2](https://github.com/iftikhar1986/flux-autoupgrade-ai/issues/2).
3. Post the Node and Compose versions, test result, SQL result and any blockers on that issue. Include the commit you tested using `git rev-parse --short HEAD`.
4. If corrections are needed, create a branch from updated `main` after PR #1 merges. Use a name such as `feature/FLUX-001-local-setup`. Link the issue in a pull request and request owner review.

## Development boundaries

- Work on one issue at a time. Include reproduction steps and test results with each change.
- Use synthetic data only. Keep external providers, customer messaging, payments and production deployments disabled.
- Reserve the bootstrap database user for setup. Create a restricted runtime role before connecting the API.
- Keep the 16 operations on hold in Document 17 disabled until the owner clears their dependencies.
