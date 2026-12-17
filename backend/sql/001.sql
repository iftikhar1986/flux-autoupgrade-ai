CREATE SCHEMA flux;

CREATE TABLE flux.tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  name text NOT NULL,
  enabled boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (slug),
  CHECK (length(btrim(slug))>0),
  CHECK (length(btrim(name))>0)
);

ALTER TABLE flux.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.tenants FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.tenants USING (id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.branches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  timezone text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,code),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(code))>0),
  CHECK (length(btrim(name))>0),
  CHECK (length(btrim(timezone))>0)
);

ALTER TABLE flux.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.branches FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.branches USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  issuer text NOT NULL,
  subject text NOT NULL,
  display_name text NOT NULL,
  enabled boolean NOT NULL,
  auth_version integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,issuer,subject),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(issuer))>0),
  CHECK (length(btrim(subject))>0),
  CHECK (length(btrim(display_name))>0),
  CHECK (auth_version>0)
);

ALTER TABLE flux.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.users FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.users USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  user_id uuid NOT NULL,
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  auth_version integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,token_hash),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,user_id) REFERENCES flux.users (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(token_hash))>0),
  CHECK (auth_version>0)
);

ALTER TABLE flux.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.sessions FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.sessions USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  code text NOT NULL,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,code),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(code))>0),
  CHECK (length(btrim(description))>0)
);

ALTER TABLE flux.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.roles FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.roles USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  role_id uuid NOT NULL,
  action text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,role_id,action),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,role_id) REFERENCES flux.roles (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(action))>0)
);

ALTER TABLE flux.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.role_permissions FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.role_permissions USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  user_id uuid NOT NULL,
  enabled boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,user_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,user_id) REFERENCES flux.users (tenant_id,id) ON DELETE RESTRICT
);

ALTER TABLE flux.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.memberships FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.memberships USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.role_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  membership_id uuid NOT NULL,
  role_id uuid NOT NULL,
  grantor_id uuid NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,membership_id,role_id,starts_at),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,membership_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,role_id) REFERENCES flux.roles (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,grantor_id) REFERENCES flux.users (tenant_id,id) ON DELETE RESTRICT,
  CHECK (ends_at>starts_at)
);

ALTER TABLE flux.role_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.role_grants FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.role_grants USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.scope_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  membership_id uuid NOT NULL,
  resource_type text NOT NULL,
  resource_id uuid NOT NULL,
  action text NOT NULL,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,membership_id,resource_type,resource_id,action),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,membership_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(resource_type))>0),
  CHECK (length(btrim(action))>0)
);

ALTER TABLE flux.scope_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.scope_grants FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.scope_grants USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  kind text NOT NULL,
  revision integer NOT NULL,
  effective_at timestamptz NOT NULL,
  rules jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,kind,revision),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(kind))>0),
  CHECK (revision>0)
);

ALTER TABLE flux.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.policies FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.policies USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  code text NOT NULL,
  revision integer NOT NULL,
  monthly_fee numeric(18,2) NOT NULL,
  currency text NOT NULL,
  features jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,code,revision),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(code))>0),
  CHECK (revision>0),
  CHECK (monthly_fee>=0),
  CHECK (length(btrim(currency))>0),
  CHECK (currency='QAR')
);

ALTER TABLE flux.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.plans FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.plans USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  plan_id uuid NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  state text NOT NULL,
  revision integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,starts_at),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,plan_id) REFERENCES flux.plans (tenant_id,id) ON DELETE RESTRICT,
  CHECK (ends_at>starts_at),
  CHECK (length(btrim(state))>0),
  CHECK (revision>0)
);

ALTER TABLE flux.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.subscriptions FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.subscriptions USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  subscription_id uuid,
  feature text NOT NULL,
  valid_from timestamptz NOT NULL,
  valid_until timestamptz NOT NULL,
  allowance integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,feature,valid_from),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,subscription_id) REFERENCES flux.subscriptions (tenant_id,id) ON DELETE RESTRICT,
  CHECK (valid_until>valid_from),
  CHECK (length(btrim(feature))>0),
  CHECK (allowance>=0)
);

ALTER TABLE flux.entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.entitlements FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.entitlements USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.usage_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  entitlement_id uuid NOT NULL,
  operation_key text NOT NULL,
  units integer NOT NULL,
  state text NOT NULL,
  event_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,operation_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,entitlement_id) REFERENCES flux.entitlements (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(operation_key))>0),
  CHECK (units>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.usage_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.usage_events FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.usage_events USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  external_ref text NOT NULL,
  display_name text NOT NULL,
  contact_ciphertext text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,external_ref),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(external_ref))>0),
  CHECK (length(btrim(display_name))>0),
  CHECK (length(btrim(contact_ciphertext))>0)
);

ALTER TABLE flux.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.customers FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.customers USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  vehicle_key text NOT NULL,
  make text NOT NULL,
  model text NOT NULL,
  model_year integer NOT NULL,
  trim_code text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,vehicle_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (model_year BETWEEN 1886 AND 2200),
  CHECK (length(btrim(vehicle_key))>0),
  CHECK (length(btrim(make))>0),
  CHECK (length(btrim(model))>0),
  CHECK (model_year>0),
  CHECK (length(btrim(trim_code))>0)
);

ALTER TABLE flux.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.vehicles FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.vehicles USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.ownerships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  vehicle_id uuid NOT NULL,
  customer_id uuid NOT NULL,
  started_on date NOT NULL,
  ended_on date,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,vehicle_id,started_on),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,vehicle_id) REFERENCES flux.vehicles (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,customer_id) REFERENCES flux.customers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (ended_on>=started_on)
);

ALTER TABLE flux.ownerships ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.ownerships FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.ownerships USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  code text NOT NULL,
  revision integer NOT NULL,
  starts_on date NOT NULL,
  ends_on date NOT NULL,
  eligibility jsonb NOT NULL,
  policy_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,code,revision),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,policy_id) REFERENCES flux.policies (tenant_id,id) ON DELETE RESTRICT,
  CHECK (ends_on>=starts_on),
  CHECK (length(btrim(code))>0),
  CHECK (revision>0)
);

ALTER TABLE flux.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.campaigns FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.campaigns USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  campaign_id uuid NOT NULL,
  vehicle_id uuid NOT NULL,
  customer_id uuid NOT NULL,
  owner_id uuid NOT NULL,
  mileage_km integer NOT NULL,
  history jsonb NOT NULL,
  state text NOT NULL,
  revision integer NOT NULL,
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,campaign_id) REFERENCES flux.campaigns (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,vehicle_id) REFERENCES flux.vehicles (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,customer_id) REFERENCES flux.customers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,owner_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (state IN ('draft','submitted','inspection','review','valued','pending','approved','sent','accepted','declined','cancelled','finalized')),
  CHECK ((closed_at IS NOT NULL) = (state IN ('declined','cancelled','finalized'))),
  CHECK (mileage_km>=0),
  CHECK (length(btrim(state))>0),
  CHECK (revision>0)
);

ALTER TABLE flux.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.cases FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.cases USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.stock (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  stock_code text NOT NULL,
  vehicle_id uuid NOT NULL,
  price numeric(18,2) NOT NULL,
  verified_at timestamptz NOT NULL,
  available boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,stock_code),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,vehicle_id) REFERENCES flux.vehicles (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(stock_code))>0),
  CHECK (price>=0)
);

ALTER TABLE flux.stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.stock FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.stock USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  stock_id uuid NOT NULL,
  case_id uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  released_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,stock_id) REFERENCES flux.stock (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,case_id) REFERENCES flux.cases (tenant_id,branch_id,id) ON DELETE RESTRICT
);

ALTER TABLE flux.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.reservations FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.reservations USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  case_id uuid NOT NULL,
  owner_id uuid NOT NULL,
  revision integer NOT NULL,
  payload jsonb NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,case_id,owner_id,revision),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,case_id) REFERENCES flux.cases (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,owner_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (revision>0)
);

ALTER TABLE flux.drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.drafts FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.drafts USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  object_key text NOT NULL,
  storage_version text NOT NULL,
  checksum text NOT NULL,
  scan_state text NOT NULL,
  hold boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,object_key,storage_version),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(object_key))>0),
  CHECK (length(btrim(storage_version))>0),
  CHECK (length(btrim(checksum))>0),
  CHECK (length(btrim(scan_state))>0)
);

ALTER TABLE flux.files ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.files FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.files USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  case_id uuid NOT NULL,
  inspector_id uuid NOT NULL,
  policy_id uuid NOT NULL,
  revision integer NOT NULL,
  score numeric(12,5),
  signed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,case_id,revision),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,case_id) REFERENCES flux.cases (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,inspector_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,policy_id) REFERENCES flux.policies (tenant_id,id) ON DELETE RESTRICT,
  CHECK (revision>0),
  CHECK (score BETWEEN 0 AND 100)
);

ALTER TABLE flux.inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.inspections FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.inspections USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.findings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  inspection_id uuid NOT NULL,
  finding_key text NOT NULL,
  item_code text NOT NULL,
  score numeric(12,5),
  weight numeric(12,5) NOT NULL,
  disposition text NOT NULL,
  resolution_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,inspection_id,finding_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,inspection_id) REFERENCES flux.inspections (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(finding_key))>0),
  CHECK (length(btrim(item_code))>0),
  CHECK (score BETWEEN 0 AND 100),
  CHECK (weight>=0),
  CHECK (length(btrim(disposition))>0),
  CHECK (length(btrim(resolution_reason))>0)
);

ALTER TABLE flux.findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.findings FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.findings USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.finding_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  finding_id uuid NOT NULL,
  file_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,finding_id,file_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,finding_id) REFERENCES flux.findings (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,file_id) REFERENCES flux.files (tenant_id,branch_id,id) ON DELETE RESTRICT
);

ALTER TABLE flux.finding_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.finding_files FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.finding_files USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.ai_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  inspection_id uuid NOT NULL,
  file_id uuid NOT NULL,
  model_version text NOT NULL,
  job_key text NOT NULL,
  result jsonb,
  disposition text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,job_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,inspection_id) REFERENCES flux.inspections (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,file_id) REFERENCES flux.files (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(model_version))>0),
  CHECK (length(btrim(job_key))>0),
  CHECK (length(btrim(disposition))>0)
);

ALTER TABLE flux.ai_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.ai_reviews FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.ai_reviews USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.market_refs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  vehicle_id uuid NOT NULL,
  source text NOT NULL,
  as_of date NOT NULL,
  trim_code text NOT NULL,
  amount numeric(18,2) NOT NULL,
  permitted boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,vehicle_id) REFERENCES flux.vehicles (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(source))>0),
  CHECK (length(btrim(trim_code))>0),
  CHECK (amount>=0)
);

ALTER TABLE flux.market_refs ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.market_refs FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.market_refs USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.valuations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  inspection_id uuid NOT NULL,
  market_ref_id uuid NOT NULL,
  evaluator_id uuid NOT NULL,
  revision integer NOT NULL,
  formula_version text NOT NULL,
  input_digest text NOT NULL,
  suggested numeric(18,2) NOT NULL,
  proposed numeric(18,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,inspection_id,revision),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,inspection_id) REFERENCES flux.inspections (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,market_ref_id) REFERENCES flux.market_refs (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,evaluator_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (revision>0),
  CHECK (length(btrim(formula_version))>0),
  CHECK (length(btrim(input_digest))>0),
  CHECK (suggested>=0),
  CHECK (proposed>=0)
);

ALTER TABLE flux.valuations ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.valuations FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.valuations USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.adjustments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  valuation_id uuid NOT NULL,
  finding_id uuid,
  basis_key text NOT NULL,
  rule_code text NOT NULL,
  base_amount numeric(18,2),
  rate numeric(12,5),
  impact numeric(18,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,valuation_id,basis_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,valuation_id) REFERENCES flux.valuations (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,finding_id) REFERENCES flux.findings (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(basis_key))>0),
  CHECK (length(btrim(rule_code))>0),
  CHECK (base_amount>=0)
);

ALTER TABLE flux.adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.adjustments FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.adjustments USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  valuation_id uuid NOT NULL,
  reviewer_id uuid NOT NULL,
  decision text NOT NULL,
  approved_credit numeric(18,2),
  reason text NOT NULL,
  decided_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,valuation_id) REFERENCES flux.valuations (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,reviewer_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (decision IN ('approve','return','reject')),
  CHECK ((decision='approve')=(approved_credit IS NOT NULL)),
  CHECK (length(btrim(decision))>0),
  CHECK (approved_credit>=0),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.approvals FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.approvals USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  case_id uuid NOT NULL,
  approval_id uuid NOT NULL,
  reservation_id uuid NOT NULL,
  revision integer NOT NULL,
  price numeric(18,2) NOT NULL,
  bonus numeric(18,2) NOT NULL,
  discount numeric(18,2) NOT NULL,
  settlement numeric(18,2) NOT NULL,
  fees numeric(18,2) NOT NULL,
  credit numeric(18,2) NOT NULL,
  balance numeric(18,2) NOT NULL,
  terms jsonb NOT NULL,
  expires_at timestamptz NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,case_id,revision),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,case_id) REFERENCES flux.cases (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,approval_id) REFERENCES flux.approvals (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,reservation_id) REFERENCES flux.reservations (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (balance=price+fees-bonus-discount-credit+settlement),
  CHECK (state IN ('draft','approved','issued','superseded','expired','cancelled','accepted','declined')),
  CHECK (revision>0),
  CHECK (price>=0),
  CHECK (bonus>=0),
  CHECK (discount>=0),
  CHECK (settlement>=0),
  CHECK (fees>=0),
  CHECK (credit>=0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.offers FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.offers USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.finance_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  offer_id uuid NOT NULL,
  deposit numeric(18,2) NOT NULL,
  charges numeric(18,2) NOT NULL,
  months integer NOT NULL,
  total_due numeric(18,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,offer_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,offer_id) REFERENCES flux.offers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (deposit>=0),
  CHECK (charges>=0),
  CHECK (months>0),
  CHECK (total_due>=0)
);

ALTER TABLE flux.finance_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.finance_plans FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.finance_plans USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.installments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  finance_plan_id uuid NOT NULL,
  sequence_no integer NOT NULL,
  amount numeric(18,2) NOT NULL,
  due_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,finance_plan_id,sequence_no),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,finance_plan_id) REFERENCES flux.finance_plans (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (sequence_no>0),
  CHECK (amount>=0)
);

ALTER TABLE flux.installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.installments FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.installments USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.postings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  offer_id uuid NOT NULL,
  document_no text NOT NULL,
  snapshot jsonb NOT NULL,
  digest text NOT NULL,
  posted_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,document_no),
  UNIQUE (tenant_id,branch_id,offer_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,offer_id) REFERENCES flux.offers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(document_no))>0),
  CHECK (length(btrim(digest))>0)
);

ALTER TABLE flux.postings ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.postings FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.postings USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.artifacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  posting_id uuid NOT NULL,
  file_id uuid NOT NULL,
  locale text NOT NULL,
  terms_digest text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,posting_id,locale),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,posting_id) REFERENCES flux.postings (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,file_id) REFERENCES flux.files (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (locale IN ('ar','en')),
  CHECK (length(btrim(locale))>0),
  CHECK (length(btrim(terms_digest))>0)
);

ALTER TABLE flux.artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.artifacts FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.artifacts USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.handoffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  posting_id uuid NOT NULL,
  actor_id uuid NOT NULL,
  handed_at timestamptz NOT NULL,
  channel text NOT NULL,
  simulated boolean NOT NULL,
  operation_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,operation_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,posting_id) REFERENCES flux.postings (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,actor_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(channel))>0),
  CHECK (length(btrim(operation_key))>0)
);

ALTER TABLE flux.handoffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.handoffs FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.handoffs USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  handoff_id uuid NOT NULL,
  outcome text NOT NULL,
  event_at timestamptz NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,handoff_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,handoff_id) REFERENCES flux.handoffs (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (outcome IN ('accepted','declined','cancelled')),
  CHECK (outcome <> 'cancelled' OR reason IS NOT NULL),
  CHECK (length(btrim(outcome))>0),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.responses FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.responses USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  response_id uuid NOT NULL,
  case_id uuid NOT NULL,
  transfer_ref text NOT NULL,
  clearance_ref text,
  proof_id uuid NOT NULL,
  delivered_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,response_id),
  UNIQUE (tenant_id,branch_id,case_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,response_id) REFERENCES flux.responses (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,case_id) REFERENCES flux.cases (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,proof_id) REFERENCES flux.files (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(transfer_ref))>0),
  CHECK (length(btrim(clearance_ref))>0)
);

ALTER TABLE flux.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.deliveries FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.deliveries USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.resales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  delivery_id uuid NOT NULL,
  proceeds numeric(18,2) NOT NULL,
  acquisition numeric(18,2) NOT NULL,
  repairs numeric(18,2) NOT NULL,
  holding numeric(18,2) NOT NULL,
  selling numeric(18,2) NOT NULL,
  sold_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,delivery_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,delivery_id) REFERENCES flux.deliveries (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (proceeds>=0),
  CHECK (acquisition>=0),
  CHECK (repairs>=0),
  CHECK (holding>=0),
  CHECK (selling>=0)
);

ALTER TABLE flux.resales ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.resales FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.resales USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.sagas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  case_id uuid NOT NULL,
  kind text NOT NULL,
  state text NOT NULL,
  revision integer NOT NULL,
  deadline timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,case_id,kind),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,case_id) REFERENCES flux.cases (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(kind))>0),
  CHECK (length(btrim(state))>0),
  CHECK (revision>0)
);

ALTER TABLE flux.sagas ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.sagas FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.sagas USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.saga_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  saga_id uuid NOT NULL,
  operation_key text NOT NULL,
  step text NOT NULL,
  state text NOT NULL,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,saga_id,operation_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,saga_id) REFERENCES flux.sagas (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(operation_key))>0),
  CHECK (length(btrim(step))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.saga_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.saga_steps FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.saga_steps USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  customer_id uuid NOT NULL,
  purpose text NOT NULL,
  channel text NOT NULL,
  granted boolean NOT NULL,
  evidence_ref text NOT NULL,
  effective_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,customer_id,purpose,channel,effective_at),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,customer_id) REFERENCES flux.customers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(purpose))>0),
  CHECK (length(btrim(channel))>0),
  CHECK (length(btrim(evidence_ref))>0)
);

ALTER TABLE flux.consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.consents FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.consents USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.retention_holds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  resource_type text NOT NULL,
  resource_id uuid NOT NULL,
  reason text NOT NULL,
  released_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(resource_type))>0),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.retention_holds ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.retention_holds FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.retention_holds USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  recipient_id uuid NOT NULL,
  event_key text NOT NULL,
  channel text NOT NULL,
  template_version text NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,recipient_id,event_key,channel,template_version),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,recipient_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(event_key))>0),
  CHECK (length(btrim(channel))>0),
  CHECK (length(btrim(template_version))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.notifications FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.notifications USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.mail_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  notification_id uuid NOT NULL,
  attempt_no integer NOT NULL,
  provider_ref text,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,notification_id,attempt_no),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,notification_id) REFERENCES flux.notifications (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (attempt_no>0),
  CHECK (length(btrim(provider_ref))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.mail_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.mail_attempts FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.mail_attempts USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  incident_key text NOT NULL,
  severity text NOT NULL,
  owner_id uuid,
  state text NOT NULL,
  acknowledged_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,incident_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,owner_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(incident_key))>0),
  CHECK (length(btrim(severity))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.alerts FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.alerts USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.billing_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  account_ref text NOT NULL,
  currency text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,account_ref),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(account_ref))>0),
  CHECK (length(btrim(currency))>0),
  CHECK (currency='QAR')
);

ALTER TABLE flux.billing_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.billing_accounts FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.billing_accounts USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.billing_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  subscription_id uuid NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  state text NOT NULL,
  lease_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,subscription_id,period_start),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,subscription_id) REFERENCES flux.subscriptions (tenant_id,id) ON DELETE RESTRICT,
  CHECK (period_end>period_start),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.billing_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.billing_runs FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.billing_runs USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  billing_run_id uuid NOT NULL,
  account_id uuid NOT NULL,
  kind text NOT NULL,
  invoice_no text NOT NULL,
  currency text NOT NULL,
  total numeric(18,2) NOT NULL,
  state text NOT NULL,
  posted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,billing_run_id,kind),
  UNIQUE (tenant_id,invoice_no),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,billing_run_id) REFERENCES flux.billing_runs (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,account_id) REFERENCES flux.billing_accounts (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(kind))>0),
  CHECK (length(btrim(invoice_no))>0),
  CHECK (length(btrim(currency))>0),
  CHECK (currency='QAR'),
  CHECK (total>=0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.invoices FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.invoices USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.invoice_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  invoice_id uuid NOT NULL,
  line_no integer NOT NULL,
  description text NOT NULL,
  amount numeric(18,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,invoice_id,line_no),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,invoice_id) REFERENCES flux.invoices (tenant_id,id) ON DELETE RESTRICT,
  CHECK (line_no>0),
  CHECK (length(btrim(description))>0)
);

ALTER TABLE flux.invoice_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.invoice_lines FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.invoice_lines USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.payment_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  invoice_id uuid NOT NULL,
  provider text NOT NULL,
  operation_key text NOT NULL,
  amount numeric(18,2) NOT NULL,
  currency text NOT NULL,
  provider_ref text,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,provider,operation_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,invoice_id) REFERENCES flux.invoices (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(provider))>0),
  CHECK (length(btrim(operation_key))>0),
  CHECK (amount>=0),
  CHECK (length(btrim(currency))>0),
  CHECK (currency='QAR'),
  CHECK (length(btrim(provider_ref))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.payment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.payment_attempts FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.payment_attempts USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.provider_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  provider text NOT NULL,
  event_key text NOT NULL,
  payment_id uuid,
  digest text NOT NULL,
  received_at timestamptz NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,provider,event_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,payment_id) REFERENCES flux.payment_attempts (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(provider))>0),
  CHECK (length(btrim(event_key))>0),
  CHECK (length(btrim(digest))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.provider_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.provider_events FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.provider_events USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.journals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  invoice_id uuid NOT NULL,
  operation_key text NOT NULL,
  kind text NOT NULL,
  currency text NOT NULL,
  posted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,operation_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,invoice_id) REFERENCES flux.invoices (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(operation_key))>0),
  CHECK (length(btrim(kind))>0),
  CHECK (length(btrim(currency))>0),
  CHECK (currency='QAR')
);

ALTER TABLE flux.journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.journals FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.journals USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.journal_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  journal_id uuid NOT NULL,
  line_no integer NOT NULL,
  account_code text NOT NULL,
  delta numeric(18,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,journal_id,line_no),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,journal_id) REFERENCES flux.journals (tenant_id,id) ON DELETE RESTRICT,
  CHECK (delta<>0),
  CHECK (line_no>0),
  CHECK (length(btrim(account_code))>0)
);

ALTER TABLE flux.journal_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.journal_lines FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.journal_lines USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  actor_ref text NOT NULL,
  branch_ref uuid,
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id uuid NOT NULL,
  correlation_id uuid NOT NULL,
  reason text NOT NULL,
  change_set jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(actor_ref))>0),
  CHECK (length(btrim(action))>0),
  CHECK (length(btrim(resource_type))>0),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.audit_events FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.audit_events USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  operation_key text NOT NULL,
  event_type text NOT NULL,
  entity_id uuid NOT NULL,
  revision integer NOT NULL,
  payload jsonb NOT NULL,
  available_at timestamptz NOT NULL,
  lease_until timestamptz,
  state text NOT NULL,
  attempts integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,operation_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(operation_key))>0),
  CHECK (length(btrim(event_type))>0),
  CHECK (revision>0),
  CHECK (length(btrim(state))>0),
  CHECK (attempts>=0)
);

ALTER TABLE flux.outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.outbox FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.outbox USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.inbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  consumer text NOT NULL,
  event_id uuid NOT NULL,
  processed_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,consumer,event_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(consumer))>0)
);

ALTER TABLE flux.inbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.inbox FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.inbox USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.job_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  task text NOT NULL,
  window_start timestamptz NOT NULL,
  state text NOT NULL,
  lease_until timestamptz,
  checkpoint jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,task,window_start),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(task))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.job_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.job_runs FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.job_runs USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.import_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  source text NOT NULL,
  batch_key text NOT NULL,
  digest text NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,source,batch_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(source))>0),
  CHECK (length(btrim(batch_key))>0),
  CHECK (length(btrim(digest))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.import_batches FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.import_batches USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.import_rows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  batch_id uuid NOT NULL,
  row_no integer NOT NULL,
  source_key text NOT NULL,
  revision integer NOT NULL,
  disposition text NOT NULL,
  error_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,batch_id,row_no),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,batch_id) REFERENCES flux.import_batches (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (row_no>0),
  CHECK (length(btrim(source_key))>0),
  CHECK (revision>0),
  CHECK (length(btrim(disposition))>0),
  CHECK (length(btrim(error_code))>0)
);

ALTER TABLE flux.import_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.import_rows FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.import_rows USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.report_exports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  requested_by uuid NOT NULL,
  file_id uuid,
  filters jsonb NOT NULL,
  as_of timestamptz NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,requested_by) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,file_id) REFERENCES flux.files (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.report_exports ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.report_exports FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.report_exports USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE UNIQUE INDEX ix_cases_1 ON flux.cases (tenant_id,campaign_id,vehicle_id) WHERE closed_at IS NULL;

CREATE UNIQUE INDEX ix_reservations_2 ON flux.reservations (tenant_id,stock_id) WHERE released_at IS NULL;

CREATE UNIQUE INDEX ix_adjustments_3 ON flux.adjustments (tenant_id,valuation_id,finding_id) WHERE finding_id IS NOT NULL;

CREATE UNIQUE INDEX ix_approvals_4 ON flux.approvals (tenant_id,valuation_id) WHERE decision='approve';

CREATE UNIQUE INDEX ix_offers_5 ON flux.offers (tenant_id,case_id) WHERE state IN ('approved','issued','accepted');

CREATE UNIQUE INDEX ix_ownerships_6 ON flux.ownerships (tenant_id,vehicle_id) WHERE ended_on IS NULL;

CREATE UNIQUE INDEX ix_payment_attempts_7 ON flux.payment_attempts (tenant_id,provider,provider_ref) WHERE provider_ref IS NOT NULL;

CREATE INDEX ix_cases_8 ON flux.cases (tenant_id,branch_id,state,created_at);

CREATE INDEX ix_outbox_9 ON flux.outbox (tenant_id,state,available_at);

CREATE INDEX ix_audit_events_10 ON flux.audit_events (tenant_id,resource_id,created_at);

CREATE INDEX ix_sessions_11 ON flux.sessions (tenant_id,user_id,expires_at);

CREATE INDEX ix_alerts_12 ON flux.alerts (tenant_id,branch_id,state);

CREATE INDEX ix_offers_13 ON flux.offers (tenant_id,branch_id,state,expires_at);

CREATE INDEX ix_sessions_14 ON flux.sessions (tenant_id,user_id);

CREATE INDEX ix_memberships_15 ON flux.memberships (tenant_id,user_id);

CREATE INDEX ix_role_grants_16 ON flux.role_grants (tenant_id,role_id);

CREATE INDEX ix_role_grants_17 ON flux.role_grants (tenant_id,grantor_id);

CREATE INDEX ix_subscriptions_18 ON flux.subscriptions (tenant_id,plan_id);

CREATE INDEX ix_entitlements_19 ON flux.entitlements (tenant_id,subscription_id);

CREATE INDEX ix_usage_events_20 ON flux.usage_events (tenant_id,entitlement_id);

CREATE INDEX ix_ownerships_21 ON flux.ownerships (tenant_id,vehicle_id);

CREATE INDEX ix_ownerships_22 ON flux.ownerships (tenant_id,branch_id,customer_id);

CREATE INDEX ix_campaigns_23 ON flux.campaigns (tenant_id,policy_id);

CREATE INDEX ix_cases_24 ON flux.cases (tenant_id,branch_id,campaign_id);

CREATE INDEX ix_cases_25 ON flux.cases (tenant_id,vehicle_id);

CREATE INDEX ix_cases_26 ON flux.cases (tenant_id,branch_id,customer_id);

CREATE INDEX ix_cases_27 ON flux.cases (tenant_id,branch_id,owner_id);

CREATE INDEX ix_stock_28 ON flux.stock (tenant_id,vehicle_id);

CREATE INDEX ix_reservations_29 ON flux.reservations (tenant_id,branch_id,stock_id);

CREATE INDEX ix_reservations_30 ON flux.reservations (tenant_id,branch_id,case_id);

CREATE INDEX ix_drafts_31 ON flux.drafts (tenant_id,branch_id,owner_id);

CREATE INDEX ix_inspections_32 ON flux.inspections (tenant_id,branch_id,inspector_id);

CREATE INDEX ix_inspections_33 ON flux.inspections (tenant_id,policy_id);

CREATE INDEX ix_finding_files_34 ON flux.finding_files (tenant_id,branch_id,file_id);

CREATE INDEX ix_ai_reviews_35 ON flux.ai_reviews (tenant_id,branch_id,inspection_id);

CREATE INDEX ix_ai_reviews_36 ON flux.ai_reviews (tenant_id,branch_id,file_id);

CREATE INDEX ix_market_refs_37 ON flux.market_refs (tenant_id,vehicle_id);

CREATE INDEX ix_valuations_38 ON flux.valuations (tenant_id,branch_id,market_ref_id);

CREATE INDEX ix_valuations_39 ON flux.valuations (tenant_id,branch_id,evaluator_id);

CREATE INDEX ix_adjustments_40 ON flux.adjustments (tenant_id,branch_id,finding_id);

CREATE INDEX ix_approvals_41 ON flux.approvals (tenant_id,branch_id,valuation_id);

CREATE INDEX ix_approvals_42 ON flux.approvals (tenant_id,branch_id,reviewer_id);

CREATE INDEX ix_offers_43 ON flux.offers (tenant_id,branch_id,approval_id);

CREATE INDEX ix_offers_44 ON flux.offers (tenant_id,branch_id,reservation_id);

CREATE INDEX ix_artifacts_45 ON flux.artifacts (tenant_id,branch_id,file_id);

CREATE INDEX ix_handoffs_46 ON flux.handoffs (tenant_id,branch_id,posting_id);

CREATE INDEX ix_handoffs_47 ON flux.handoffs (tenant_id,branch_id,actor_id);

CREATE INDEX ix_deliveries_48 ON flux.deliveries (tenant_id,branch_id,proof_id);

CREATE INDEX ix_alerts_49 ON flux.alerts (tenant_id,branch_id,owner_id);

CREATE INDEX ix_invoices_50 ON flux.invoices (tenant_id,account_id);

CREATE INDEX ix_payment_attempts_51 ON flux.payment_attempts (tenant_id,invoice_id);

CREATE INDEX ix_provider_events_52 ON flux.provider_events (tenant_id,payment_id);

CREATE INDEX ix_journals_53 ON flux.journals (tenant_id,invoice_id);

CREATE INDEX ix_report_exports_54 ON flux.report_exports (tenant_id,branch_id,requested_by);

CREATE INDEX ix_report_exports_55 ON flux.report_exports (tenant_id,branch_id,file_id);

CREATE FUNCTION flux.immutable_record() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'append only'; END $$;
DO $body$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['audit_events','postings','approvals','consents','deliveries','usage_events','market_refs','policies'] LOOP
 EXECUTE format('CREATE TRIGGER frozen BEFORE UPDATE OR DELETE ON flux.%I FOR EACH ROW EXECUTE FUNCTION flux.immutable_record()',t);
 END LOOP;
END $body$;
CREATE FUNCTION flux.check_approval() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM flux.valuations v JOIN flux.memberships a ON a.id=v.evaluator_id JOIN flux.memberships b ON b.id=NEW.reviewer_id WHERE v.id=NEW.valuation_id AND a.user_id<>b.user_id AND b.enabled) THEN RAISE EXCEPTION 'independent reviewer required'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER independent BEFORE INSERT ON flux.approvals FOR EACH ROW EXECUTE FUNCTION flux.check_approval();
CREATE FUNCTION flux.check_offer() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM flux.approvals a JOIN flux.valuations v ON v.id=a.valuation_id JOIN flux.inspections i ON i.id=v.inspection_id JOIN flux.reservations r ON r.id=NEW.reservation_id WHERE a.id=NEW.approval_id AND a.decision='approve' AND a.approved_credit=NEW.credit AND i.case_id=NEW.case_id AND r.case_id=NEW.case_id AND i.signed_at IS NOT NULL) THEN RAISE EXCEPTION 'inconsistent offer'; END IF;
 IF TG_OP='UPDATE' AND (to_jsonb(OLD)-'state') IS DISTINCT FROM (to_jsonb(NEW)-'state') THEN RAISE EXCEPTION 'new revision required'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER valid_offer BEFORE INSERT OR UPDATE ON flux.offers FOR EACH ROW EXECUTE FUNCTION flux.check_offer();
CREATE FUNCTION flux.check_journal() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE locked_at timestamptz;
BEGIN
 IF TG_TABLE_NAME='journals' THEN
  IF TG_OP='INSERT' THEN
   IF NEW.posted_at IS NOT NULL THEN RAISE EXCEPTION 'create draft first'; END IF;
  ELSE
   IF OLD.posted_at IS NOT NULL THEN RAISE EXCEPTION 'posted journal'; END IF;
   IF TG_OP='DELETE' THEN RETURN OLD; END IF;
   IF NEW.posted_at IS NOT NULL AND NOT EXISTS (SELECT 1 FROM flux.journal_lines WHERE journal_id=NEW.id HAVING count(*)>=2 AND sum(delta)=0) THEN RAISE EXCEPTION 'unbalanced journal'; END IF;
  END IF;
 ELSE
  IF TG_OP='UPDATE' AND OLD.journal_id<>NEW.journal_id THEN RAISE EXCEPTION 'cannot move line'; END IF;
  SELECT posted_at INTO locked_at FROM flux.journals WHERE id=CASE WHEN TG_OP='DELETE' THEN OLD.journal_id ELSE NEW.journal_id END FOR UPDATE;
  IF NOT FOUND OR locked_at IS NOT NULL THEN RAISE EXCEPTION 'journal unavailable'; END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER journal_lock BEFORE INSERT OR UPDATE OR DELETE ON flux.journals FOR EACH ROW EXECUTE FUNCTION flux.check_journal();
CREATE TRIGGER line_lock BEFORE INSERT OR UPDATE OR DELETE ON flux.journal_lines FOR EACH ROW EXECUTE FUNCTION flux.check_journal();
