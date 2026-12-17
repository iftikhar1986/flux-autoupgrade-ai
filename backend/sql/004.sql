-- A resource without a binding is invisible to the API.
CREATE TABLE flux_api.bindings (
 tenant_id uuid NOT NULL, branch_id uuid NOT NULL, branch_brand_id uuid NOT NULL,
 entity text NOT NULL, resource_id uuid NOT NULL,
 PRIMARY KEY(tenant_id,entity,resource_id),
 FOREIGN KEY(tenant_id,branch_id,branch_brand_id)
 REFERENCES flux.branch_brands(tenant_id,branch_id,id)
);
CREATE INDEX binding_lookup ON flux_api.bindings(tenant_id,branch_id,branch_brand_id,entity,resource_id);
ALTER TABLE flux_api.bindings ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux_api.bindings FORCE ROW LEVEL SECURITY;
CREATE POLICY workspace ON flux_api.bindings USING (
 tenant_id=nullif(current_setting('flux.tenant',true),'')::uuid
 AND branch_id=nullif(current_setting('flux.branch',true),'')::uuid);
