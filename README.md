# flux-autoupgrade-ai

Private development workspace for FLUX AutoUpgrade AI. This branch establishes the project layout. The application is still to be implemented.

## First checkout

Use Node.js 24 and Docker Compose v2. From the repository root, run:

```sh
node --test tests/unit/workspace.test.mjs
cp -n .env.example .env
```

Set POSTGRES_PASSWORD in your local .env to a unique development value. Then run:

```sh
docker compose up -d --wait db
docker compose exec db psql -U flux_local -d flux_dev -c 'SELECT 1'
docker compose down
```

The volume persists across restarts. The database is local only. Use synthetic data and keep all external providers disabled. The local bootstrap account is for setup only. Create a restricted runtime role before connecting the API.

## Contributing

Pick one Sprint 0 issue at a time. Branch from the latest main after this setup merges. Use feature/FLUX-001-short-name and open a pull request with test evidence for owner review. Record blockers in the issue. Never commit customer data, real keys or local environment files.

See [Sprint 0](docs/sprint-0.md) for the first demo. No production deployments or live integrations are in scope.
