-- Run once as schema owner in a NEW disposable development database via psql
\set ON_ERROR_STOP on
BEGIN;
\ir sql/001.sql
\ir sql/002.sql
\ir sql/003.sql
\ir sql/004.sql
\ir sql/005.sql
GRANT USAGE ON SCHEMA flux,flux_api TO flux_app;
GRANT SELECT,INSERT,UPDATE ON ALL TABLES IN SCHEMA flux,flux_api TO flux_app;

REVOKE UPDATE ON flux_api.bindings,flux.audit_events,flux_api.records FROM flux_app;
COMMIT;
