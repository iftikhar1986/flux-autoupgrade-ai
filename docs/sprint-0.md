# Sprint 0 • Local development

Work in order, with one active issue. Confirm weekly availability before committing to a demo date. Keep all 16 blocked operations from Document 17 disabled.

## FLUX-001 • Verify the local workspace

Run the README steps on a clean checkout. Record Node and Compose versions, successful SQL check and any corrections. Confirm .env is ignored. Review Documents 08, 09 and 14–17.

## FLUX-002 • Set up TypeScript and automated checks

Add a shared TS configuration, lint and format scripts, lockfile and GitHub Actions checks. Demonstrate npm ci, type checks and tests on a clean pull request. Use no deployment credentials.

## FLUX-003 • Connect PostgreSQL with Sequelize

Use Document 09 to create a first reversible migration and restricted application role. Verify fresh migration, rollback and reapply. Prove two synthetic tenants cannot read each other’s data.

## FLUX-004 • Build Express health checks

Add liveness and database readiness endpoints, configuration validation, request IDs and sanitized errors. Test readiness returns 503 with the database stopped and 200 on recovery. Keep blocked operations disabled.

## FLUX-005 • Build the React portal shell

Use React, TypeScript, Tailwind CSS and shadcn/ui. Follow Document 15 for the Azure-style header, navigation and content area. Demonstrate keyboard navigation, English and Arabic RTL, plus API status and unavailable states.

## FLUX-006 • Demonstrate a clean installation

Update the README and reproduce the installation on a second machine. Show the portal, database readiness, passing checks and recovery after stopping and starting PostgreSQL. Record remaining blockers and owner feedback.
