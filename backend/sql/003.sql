-- Supplementary API records. The original 97 tables remain intact.
CREATE SCHEMA flux_api;
CREATE TABLE flux_api.records (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 tenant_id uuid NOT NULL, branch_id uuid NOT NULL, actor_id uuid NOT NULL,
 kind text NOT NULL, parent_id uuid, payload jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY (tenant_id,branch_id,actor_id) REFERENCES flux.memberships(tenant_id,branch_id,id)
);
CREATE INDEX record_lookup ON flux_api.records(tenant_id,branch_id,kind,parent_id,created_at DESC);
ALTER TABLE flux_api.records ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux_api.records FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux_api.records USING
(tenant_id=nullif(current_setting('flux.tenant',true),'')::uuid AND branch_id=nullif(current_setting('flux.branch',true),'')::uuid);
