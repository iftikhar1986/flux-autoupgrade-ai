CREATE TABLE flux.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  code text NOT NULL,
  display_name text NOT NULL,
  enabled boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,code),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  CHECK (length(btrim(code))>0),
  CHECK (length(btrim(display_name))>0)
);

ALTER TABLE flux.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.brands FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.brands USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.branch_brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  brand_id uuid NOT NULL,
  enabled boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,brand_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,brand_id) REFERENCES flux.brands (tenant_id,id) ON DELETE RESTRICT
);

ALTER TABLE flux.branch_brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.branch_brands FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.branch_brands USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.brand_access (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  membership_id uuid NOT NULL,
  branch_brand_id uuid NOT NULL,
  granted_by uuid NOT NULL,
  valid_from timestamptz NOT NULL,
  valid_to timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,membership_id,branch_brand_id,valid_from),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,membership_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,branch_brand_id) REFERENCES flux.branch_brands (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,granted_by) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (valid_to>valid_from),
  CHECK (membership_id<>granted_by)
);

ALTER TABLE flux.brand_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.brand_access FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.brand_access USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.campaign_brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  campaign_id uuid NOT NULL,
  branch_brand_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,campaign_id,branch_brand_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,campaign_id) REFERENCES flux.campaigns (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,branch_brand_id) REFERENCES flux.branch_brands (tenant_id,branch_id,id) ON DELETE RESTRICT
);

ALTER TABLE flux.campaign_brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.campaign_brands FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.campaign_brands USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.authority_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  membership_id uuid NOT NULL,
  policy_id uuid NOT NULL,
  max_credit numeric(18,2) NOT NULL,
  min_margin numeric(18,2) NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  grantor_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,membership_id,policy_id,starts_at),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,membership_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,policy_id) REFERENCES flux.policies (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,grantor_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (ends_at>starts_at),
  CHECK (membership_id<>grantor_id),
  CHECK (max_credit>=0)
);

ALTER TABLE flux.authority_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.authority_limits FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.authority_limits USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.approval_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  valuation_id uuid NOT NULL,
  authority_id uuid NOT NULL,
  delegated_by uuid,
  due_at timestamptz NOT NULL,
  state text NOT NULL,
  decision_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,valuation_id,authority_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,valuation_id) REFERENCES flux.valuations (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,authority_id) REFERENCES flux.authority_limits (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,delegated_by) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,decision_id) REFERENCES flux.approvals (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (state IN ('pending','returned','approved','rejected','expired')),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.approval_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.approval_tasks FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.approval_tasks USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.identity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  user_id uuid NOT NULL,
  session_id uuid,
  kind text NOT NULL,
  actor_ref text NOT NULL,
  occurred_at timestamptz NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,user_id) REFERENCES flux.users (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,session_id) REFERENCES flux.sessions (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(kind))>0),
  CHECK (length(btrim(actor_ref))>0),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.identity_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.identity_events FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.identity_events USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.customer_merges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  source_id uuid NOT NULL,
  survivor_id uuid NOT NULL,
  reviewer_id uuid NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,source_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,source_id) REFERENCES flux.customers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,survivor_id) REFERENCES flux.customers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,reviewer_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (source_id<>survivor_id),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.customer_merges ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.customer_merges FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.customer_merges USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.case_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  case_id uuid NOT NULL,
  revision integer NOT NULL,
  actor_id uuid NOT NULL,
  from_state text,
  to_state text NOT NULL,
  reason text NOT NULL,
  operation_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,case_id,revision),
  UNIQUE (tenant_id,branch_id,operation_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,case_id) REFERENCES flux.cases (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,actor_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (revision>0),
  CHECK (length(btrim(from_state))>0),
  CHECK (length(btrim(to_state))>0),
  CHECK (length(btrim(reason))>0),
  CHECK (length(btrim(operation_key))>0)
);

ALTER TABLE flux.case_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.case_events FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.case_events USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.inspection_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  finding_id uuid NOT NULL,
  reviewer_id uuid NOT NULL,
  kind text NOT NULL,
  reason text NOT NULL,
  prior_snapshot jsonb NOT NULL,
  reviewed_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,finding_id) REFERENCES flux.findings (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,reviewer_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(kind))>0),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.inspection_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.inspection_reviews FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.inspection_reviews USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.analysis_decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  review_id uuid NOT NULL,
  finding_id uuid,
  inspector_id uuid NOT NULL,
  confidence numeric(12,5),
  decision text NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,review_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,review_id) REFERENCES flux.ai_reviews (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,finding_id) REFERENCES flux.findings (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,inspector_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (confidence BETWEEN 0 AND 1),
  CHECK (decision IN ('confirm','reject','defer')),
  CHECK (length(btrim(decision))>0),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.analysis_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.analysis_decisions FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.analysis_decisions USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.calculation_traces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  valuation_id uuid NOT NULL,
  offer_id uuid,
  policy_id uuid NOT NULL,
  formula_version text NOT NULL,
  input_digest text NOT NULL,
  inputs jsonb NOT NULL,
  results jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,valuation_id,input_digest,formula_version),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,valuation_id) REFERENCES flux.valuations (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,offer_id) REFERENCES flux.offers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,policy_id) REFERENCES flux.policies (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(formula_version))>0),
  CHECK (length(btrim(input_digest))>0)
);

ALTER TABLE flux.calculation_traces ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.calculation_traces FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.calculation_traces USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.finance_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  offer_id uuid NOT NULL,
  officer_id uuid NOT NULL,
  settlement_ref text NOT NULL,
  verified_amount numeric(18,2) NOT NULL,
  outcome text NOT NULL,
  reason text NOT NULL,
  checked_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,offer_id) REFERENCES flux.offers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,officer_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (outcome IN ('verified','hold','rejected')),
  CHECK (length(btrim(settlement_ref))>0),
  CHECK (verified_amount>=0),
  CHECK (length(btrim(outcome))>0),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.finance_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.finance_reviews FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.finance_reviews USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.document_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  posting_id uuid NOT NULL,
  actor_id uuid NOT NULL,
  kind text NOT NULL,
  supersedes_id uuid,
  reason text NOT NULL,
  operation_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,operation_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,posting_id) REFERENCES flux.postings (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,actor_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,supersedes_id) REFERENCES flux.postings (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (posting_id<>supersedes_id),
  CHECK (length(btrim(kind))>0),
  CHECK (length(btrim(reason))>0),
  CHECK (length(btrim(operation_key))>0)
);

ALTER TABLE flux.document_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.document_events FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.document_events USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.subscription_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  subscription_id uuid NOT NULL,
  revision integer NOT NULL,
  prior_state text NOT NULL,
  next_state text NOT NULL,
  effective_at timestamptz NOT NULL,
  plan_id uuid NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  source_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,subscription_id,revision),
  UNIQUE (tenant_id,source_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,subscription_id) REFERENCES flux.subscriptions (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,plan_id) REFERENCES flux.plans (tenant_id,id) ON DELETE RESTRICT,
  CHECK (period_end>period_start),
  CHECK (revision>0),
  CHECK (length(btrim(prior_state))>0),
  CHECK (length(btrim(next_state))>0),
  CHECK (length(btrim(source_key))>0)
);

ALTER TABLE flux.subscription_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.subscription_events FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.subscription_events USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.quota_buckets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  entitlement_id uuid NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  capacity integer NOT NULL,
  reserved integer NOT NULL,
  consumed integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,entitlement_id,period_start),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,entitlement_id) REFERENCES flux.entitlements (tenant_id,id) ON DELETE RESTRICT,
  CHECK (period_end>period_start),
  CHECK (reserved+consumed<=capacity),
  CHECK (capacity>=0),
  CHECK (reserved>=0),
  CHECK (consumed>=0)
);

ALTER TABLE flux.quota_buckets ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.quota_buckets FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.quota_buckets USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.usage_holds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  bucket_id uuid NOT NULL,
  operation_key text NOT NULL,
  units integer NOT NULL,
  expires_at timestamptz NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,operation_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,bucket_id) REFERENCES flux.quota_buckets (tenant_id,id) ON DELETE RESTRICT,
  CHECK (state IN ('reserved','released','committed')),
  CHECK (length(btrim(operation_key))>0),
  CHECK (units>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.usage_holds ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.usage_holds FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.usage_holds USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.billing_checkpoints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  run_id uuid NOT NULL,
  step text NOT NULL,
  attempt_no integer NOT NULL,
  lease_token uuid NOT NULL,
  lease_until timestamptz NOT NULL,
  status text NOT NULL,
  provider_key text,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,run_id,step,attempt_no),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,run_id) REFERENCES flux.billing_runs (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(step))>0),
  CHECK (attempt_no>0),
  CHECK (length(btrim(status))>0),
  CHECK (length(btrim(provider_key))>0)
);

ALTER TABLE flux.billing_checkpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.billing_checkpoints FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.billing_checkpoints USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  attempt_id uuid NOT NULL,
  event_id uuid NOT NULL,
  amount numeric(18,2) NOT NULL,
  currency text NOT NULL,
  settled_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,attempt_id),
  UNIQUE (tenant_id,event_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,attempt_id) REFERENCES flux.payment_attempts (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,event_id) REFERENCES flux.provider_events (tenant_id,id) ON DELETE RESTRICT,
  CHECK (amount>0),
  CHECK (amount>=0),
  CHECK (length(btrim(currency))>0),
  CHECK (currency='QAR')
);

ALTER TABLE flux.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.collections FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.collections USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.credit_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  invoice_id uuid NOT NULL,
  document_no text NOT NULL,
  amount numeric(18,2) NOT NULL,
  currency text NOT NULL,
  reason text NOT NULL,
  actor_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,document_no),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,invoice_id) REFERENCES flux.invoices (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,actor_id) REFERENCES flux.users (tenant_id,id) ON DELETE RESTRICT,
  CHECK (amount>0),
  CHECK (length(btrim(document_no))>0),
  CHECK (amount>=0),
  CHECK (length(btrim(currency))>0),
  CHECK (currency='QAR'),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.credit_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.credit_notes FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.credit_notes USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  collection_id uuid NOT NULL,
  credit_id uuid NOT NULL,
  amount numeric(18,2) NOT NULL,
  currency text NOT NULL,
  operation_key text NOT NULL,
  provider_ref text,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,operation_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,collection_id) REFERENCES flux.collections (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,credit_id) REFERENCES flux.credit_notes (tenant_id,id) ON DELETE RESTRICT,
  CHECK (amount>0),
  CHECK (state IN ('pending','unknown','settled','failed')),
  CHECK (amount>=0),
  CHECK (length(btrim(currency))>0),
  CHECK (currency='QAR'),
  CHECK (length(btrim(operation_key))>0),
  CHECK (length(btrim(provider_ref))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.refunds FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.refunds USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.reconciliation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  invoice_id uuid NOT NULL,
  payment_id uuid,
  event_id uuid,
  reason text NOT NULL,
  state text NOT NULL,
  reviewer_id uuid,
  resolution text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,invoice_id) REFERENCES flux.invoices (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,payment_id) REFERENCES flux.payment_attempts (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,event_id) REFERENCES flux.provider_events (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,reviewer_id) REFERENCES flux.users (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(reason))>0),
  CHECK (length(btrim(state))>0),
  CHECK (length(btrim(resolution))>0)
);

ALTER TABLE flux.reconciliation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.reconciliation_items FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.reconciliation_items USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.ledger_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  journal_id uuid NOT NULL,
  collection_id uuid,
  credit_id uuid,
  refund_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,journal_id),
  UNIQUE (tenant_id,collection_id),
  UNIQUE (tenant_id,credit_id),
  UNIQUE (tenant_id,refund_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,journal_id) REFERENCES flux.journals (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,collection_id) REFERENCES flux.collections (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,credit_id) REFERENCES flux.credit_notes (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,refund_id) REFERENCES flux.refunds (tenant_id,id) ON DELETE RESTRICT,
  CHECK (num_nonnulls(collection_id,credit_id,refund_id)=1)
);

ALTER TABLE flux.ledger_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.ledger_sources FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.ledger_sources USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.channel_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  customer_id uuid NOT NULL,
  channel text NOT NULL,
  purpose text NOT NULL,
  locale text NOT NULL,
  enabled boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,customer_id,channel,purpose),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,customer_id) REFERENCES flux.customers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(channel))>0),
  CHECK (length(btrim(purpose))>0),
  CHECK (length(btrim(locale))>0)
);

ALTER TABLE flux.channel_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.channel_preferences FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.channel_preferences USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.message_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  code text NOT NULL,
  revision integer NOT NULL,
  locale text NOT NULL,
  body_text text NOT NULL,
  purpose text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,code,revision,locale),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  CHECK (locale IN ('en','ar')),
  CHECK (length(btrim(code))>0),
  CHECK (revision>0),
  CHECK (length(btrim(locale))>0),
  CHECK (length(btrim(body_text))>0),
  CHECK (length(btrim(purpose))>0)
);

ALTER TABLE flux.message_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.message_templates FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.message_templates USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.customer_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  customer_id uuid NOT NULL,
  template_id uuid NOT NULL,
  event_key text NOT NULL,
  channel text NOT NULL,
  purpose text NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,customer_id,template_id,event_key,channel),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,customer_id) REFERENCES flux.customers (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,template_id) REFERENCES flux.message_templates (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(event_key))>0),
  CHECK (length(btrim(channel))>0),
  CHECK (length(btrim(purpose))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.customer_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.customer_messages FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.customer_messages USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.message_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  message_id uuid NOT NULL,
  attempt_no integer NOT NULL,
  provider_ref text,
  status text NOT NULL,
  occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,message_id,attempt_no),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,message_id) REFERENCES flux.customer_messages (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (attempt_no>0),
  CHECK (length(btrim(provider_ref))>0),
  CHECK (length(btrim(status))>0)
);

ALTER TABLE flux.message_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.message_attempts FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.message_attempts USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.alert_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  alert_id uuid NOT NULL,
  actor_id uuid,
  kind text NOT NULL,
  reason text NOT NULL,
  occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,alert_id) REFERENCES flux.alerts (tenant_id,branch_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,actor_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(kind))>0),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.alert_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.alert_events FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.alert_events USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.disposal_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  resource_type text NOT NULL,
  resource_id uuid NOT NULL,
  policy_id uuid NOT NULL,
  actor_id uuid NOT NULL,
  action text NOT NULL,
  reason text NOT NULL,
  action_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,policy_id) REFERENCES flux.policies (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,actor_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (action IN ('held','authorized','disposed','failed')),
  CHECK (length(btrim(resource_type))>0),
  CHECK (length(btrim(action))>0),
  CHECK (length(btrim(reason))>0)
);

ALTER TABLE flux.disposal_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.disposal_events FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.disposal_events USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.request_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  actor_id uuid NOT NULL,
  operation text NOT NULL,
  request_key text NOT NULL,
  input_digest text NOT NULL,
  result_ref uuid,
  state text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,actor_id,operation,request_key),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,actor_id) REFERENCES flux.memberships (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (state IN ('pending','complete','failed')),
  CHECK (length(btrim(operation))>0),
  CHECK (length(btrim(request_key))>0),
  CHECK (length(btrim(input_digest))>0),
  CHECK (length(btrim(state))>0)
);

ALTER TABLE flux.request_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.request_keys FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.request_keys USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.message_envelopes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  outbox_id uuid NOT NULL,
  branch_id_hint uuid,
  producer text NOT NULL,
  schema_version integer NOT NULL,
  correlation_id uuid NOT NULL,
  causation_id uuid,
  actor_ref text NOT NULL,
  purpose text NOT NULL,
  occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,outbox_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,outbox_id) REFERENCES flux.outbox (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id_hint) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(producer))>0),
  CHECK (schema_version>0),
  CHECK (length(btrim(actor_ref))>0),
  CHECK (length(btrim(purpose))>0)
);

ALTER TABLE flux.message_envelopes ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.message_envelopes FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.message_envelopes USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.job_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  outbox_id uuid NOT NULL,
  attempt_no integer NOT NULL,
  lease_token uuid NOT NULL,
  started_at timestamptz NOT NULL,
  lease_until timestamptz NOT NULL,
  status text NOT NULL,
  error_code text,
  replay_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,outbox_id,attempt_no),
  UNIQUE (tenant_id,lease_token),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,outbox_id) REFERENCES flux.outbox (tenant_id,id) ON DELETE RESTRICT,
  CHECK (lease_until>started_at),
  CHECK (attempt_no>0),
  CHECK (length(btrim(status))>0),
  CHECK (length(btrim(error_code))>0),
  CHECK (length(btrim(replay_reason))>0)
);

ALTER TABLE flux.job_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.job_attempts FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.job_attempts USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE TABLE flux.source_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  batch_id uuid NOT NULL,
  source text NOT NULL,
  source_key text NOT NULL,
  revision integer NOT NULL,
  payload_digest text NOT NULL,
  target_type text NOT NULL,
  target_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,source,source_key,revision),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,batch_id) REFERENCES flux.import_batches (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(source))>0),
  CHECK (length(btrim(source_key))>0),
  CHECK (revision>0),
  CHECK (length(btrim(payload_digest))>0),
  CHECK (length(btrim(target_type))>0)
);

ALTER TABLE flux.source_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.source_revisions FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.source_revisions USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.report_cutoffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  export_id uuid NOT NULL,
  projection_version text NOT NULL,
  filters_digest text NOT NULL,
  data_through timestamptz NOT NULL,
  row_count integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,branch_id,id),
  UNIQUE (tenant_id,branch_id,export_id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id) REFERENCES flux.branches (tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,branch_id,export_id) REFERENCES flux.report_exports (tenant_id,branch_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(projection_version))>0),
  CHECK (length(btrim(filters_digest))>0),
  CHECK (row_count>=0)
);

ALTER TABLE flux.report_cutoffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.report_cutoffs FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.report_cutoffs USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid AND branch_id = NULLIF(current_setting('flux.branch',true),'')::uuid);

CREATE TABLE flux.recovery_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  job_id uuid NOT NULL,
  backup_ref text NOT NULL,
  object_manifest text NOT NULL,
  restored_to timestamptz NOT NULL,
  elapsed_seconds integer NOT NULL,
  result text NOT NULL,
  notes text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id) REFERENCES flux.tenants (id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,job_id) REFERENCES flux.job_runs (tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(btrim(backup_ref))>0),
  CHECK (length(btrim(object_manifest))>0),
  CHECK (elapsed_seconds>=0),
  CHECK (length(btrim(result))>0),
  CHECK (length(btrim(notes))>0)
);

ALTER TABLE flux.recovery_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE flux.recovery_checks FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON flux.recovery_checks USING (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('flux.tenant',true),'')::uuid);

CREATE INDEX ix_branch_brands_56 ON flux.branch_brands (tenant_id,brand_id);

CREATE INDEX ix_brand_access_57 ON flux.brand_access (tenant_id,branch_id,branch_brand_id);

CREATE INDEX ix_brand_access_58 ON flux.brand_access (tenant_id,branch_id,granted_by);

CREATE INDEX ix_campaign_brands_59 ON flux.campaign_brands (tenant_id,branch_id,branch_brand_id);

CREATE INDEX ix_authority_limits_60 ON flux.authority_limits (tenant_id,policy_id);

CREATE INDEX ix_authority_limits_61 ON flux.authority_limits (tenant_id,branch_id,grantor_id);

CREATE INDEX ix_approval_tasks_62 ON flux.approval_tasks (tenant_id,branch_id,authority_id);

CREATE INDEX ix_approval_tasks_63 ON flux.approval_tasks (tenant_id,branch_id,delegated_by);

CREATE INDEX ix_approval_tasks_64 ON flux.approval_tasks (tenant_id,branch_id,decision_id);

CREATE INDEX ix_identity_events_65 ON flux.identity_events (tenant_id,user_id);

CREATE INDEX ix_identity_events_66 ON flux.identity_events (tenant_id,session_id);

CREATE INDEX ix_customer_merges_67 ON flux.customer_merges (tenant_id,branch_id,survivor_id);

CREATE INDEX ix_customer_merges_68 ON flux.customer_merges (tenant_id,branch_id,reviewer_id);

CREATE INDEX ix_case_events_69 ON flux.case_events (tenant_id,branch_id,actor_id);

CREATE INDEX ix_inspection_reviews_70 ON flux.inspection_reviews (tenant_id,branch_id,finding_id);

CREATE INDEX ix_inspection_reviews_71 ON flux.inspection_reviews (tenant_id,branch_id,reviewer_id);

CREATE INDEX ix_analysis_decisions_72 ON flux.analysis_decisions (tenant_id,branch_id,finding_id);

CREATE INDEX ix_analysis_decisions_73 ON flux.analysis_decisions (tenant_id,branch_id,inspector_id);

CREATE INDEX ix_calculation_traces_74 ON flux.calculation_traces (tenant_id,branch_id,offer_id);

CREATE INDEX ix_calculation_traces_75 ON flux.calculation_traces (tenant_id,policy_id);

CREATE INDEX ix_finance_reviews_76 ON flux.finance_reviews (tenant_id,branch_id,offer_id);

CREATE INDEX ix_finance_reviews_77 ON flux.finance_reviews (tenant_id,branch_id,officer_id);

CREATE INDEX ix_document_events_78 ON flux.document_events (tenant_id,branch_id,posting_id);

CREATE INDEX ix_document_events_79 ON flux.document_events (tenant_id,branch_id,actor_id);

CREATE INDEX ix_document_events_80 ON flux.document_events (tenant_id,branch_id,supersedes_id);

CREATE INDEX ix_subscription_events_81 ON flux.subscription_events (tenant_id,plan_id);

CREATE INDEX ix_usage_holds_82 ON flux.usage_holds (tenant_id,bucket_id);

CREATE INDEX ix_credit_notes_83 ON flux.credit_notes (tenant_id,invoice_id);

CREATE INDEX ix_credit_notes_84 ON flux.credit_notes (tenant_id,actor_id);

CREATE INDEX ix_refunds_85 ON flux.refunds (tenant_id,collection_id);

CREATE INDEX ix_refunds_86 ON flux.refunds (tenant_id,credit_id);

CREATE INDEX ix_reconciliation_items_87 ON flux.reconciliation_items (tenant_id,invoice_id);

CREATE INDEX ix_reconciliation_items_88 ON flux.reconciliation_items (tenant_id,payment_id);

CREATE INDEX ix_reconciliation_items_89 ON flux.reconciliation_items (tenant_id,event_id);

CREATE INDEX ix_reconciliation_items_90 ON flux.reconciliation_items (tenant_id,reviewer_id);

CREATE INDEX ix_customer_messages_91 ON flux.customer_messages (tenant_id,branch_id,template_id);

CREATE INDEX ix_alert_events_92 ON flux.alert_events (tenant_id,branch_id,alert_id);

CREATE INDEX ix_alert_events_93 ON flux.alert_events (tenant_id,branch_id,actor_id);

CREATE INDEX ix_disposal_events_94 ON flux.disposal_events (tenant_id,policy_id);

CREATE INDEX ix_disposal_events_95 ON flux.disposal_events (tenant_id,branch_id,actor_id);

CREATE INDEX ix_message_envelopes_96 ON flux.message_envelopes (tenant_id,branch_id_hint);

CREATE INDEX ix_source_revisions_97 ON flux.source_revisions (tenant_id,branch_id,batch_id);

CREATE INDEX ix_recovery_checks_98 ON flux.recovery_checks (tenant_id,job_id);

CREATE INDEX ix_usage_holds_99 ON flux.usage_holds (tenant_id,state,expires_at);

CREATE INDEX ix_approval_tasks_100 ON flux.approval_tasks (tenant_id,branch_id,state,due_at);

CREATE UNIQUE INDEX ix_refunds_101 ON flux.refunds (tenant_id,provider_ref) WHERE provider_ref IS NOT NULL;

CREATE UNIQUE INDEX ix_job_attempts_102 ON flux.job_attempts (tenant_id,outbox_id) WHERE status='running';

CREATE UNIQUE INDEX ix_billing_checkpoints_103 ON flux.billing_checkpoints (tenant_id,run_id) WHERE status='running';

CREATE UNIQUE INDEX ix_payment_attempts_104 ON flux.payment_attempts (tenant_id,invoice_id) WHERE state IN ('pending','unknown','submitted');

CREATE INDEX ix_consents_105 ON flux.consents (tenant_id,branch_id,customer_id,purpose,channel,effective_at DESC);

CREATE INDEX ix_role_grants_106 ON flux.role_grants (tenant_id,branch_id,membership_id,starts_at);
-- Safety checks for v1.1. No synthetic history is added to legacy records.
CREATE FUNCTION flux.guard_exchange() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_TABLE_NAME='adjustments' THEN
  IF NEW.finding_id IS NOT NULL AND NOT EXISTS(SELECT FROM flux.findings f JOIN flux.valuations v ON v.inspection_id=f.inspection_id WHERE f.id=NEW.finding_id AND v.id=NEW.valuation_id) THEN RAISE EXCEPTION 'finding belongs to another inspection'; END IF;
 ELSIF TG_TABLE_NAME='calculation_traces' THEN
  IF NEW.offer_id IS NOT NULL AND NOT EXISTS(SELECT FROM flux.offers o JOIN flux.approvals a ON a.id=o.approval_id WHERE o.id=NEW.offer_id AND a.valuation_id=NEW.valuation_id) THEN RAISE EXCEPTION 'trace offer mismatch'; END IF;
 ELSIF TG_TABLE_NAME='analysis_decisions' THEN
  IF NEW.finding_id IS NOT NULL AND NOT EXISTS(SELECT FROM flux.ai_reviews r JOIN flux.findings f ON f.inspection_id=r.inspection_id WHERE r.id=NEW.review_id AND f.id=NEW.finding_id) THEN RAISE EXCEPTION 'AI finding mismatch'; END IF;
 ELSIF TG_TABLE_NAME='finance_reviews' THEN
  IF NEW.outcome='verified' AND NOT EXISTS(SELECT FROM flux.offers WHERE id=NEW.offer_id AND settlement=NEW.verified_amount) THEN RAISE EXCEPTION 'incorrect settlement'; END IF;
 ELSIF TG_TABLE_NAME='approval_tasks' THEN
  IF NEW.decision_id IS NOT NULL AND NOT EXISTS(SELECT FROM flux.approvals a JOIN flux.authority_limits b ON b.id=NEW.authority_id WHERE a.id=NEW.decision_id AND a.valuation_id=NEW.valuation_id AND a.reviewer_id=b.membership_id AND a.decided_at>=b.starts_at AND a.decided_at<b.ends_at AND (a.approved_credit IS NULL OR a.approved_credit<=b.max_credit)) THEN RAISE EXCEPTION 'invalid authority'; END IF;
 ELSIF TG_TABLE_NAME='handoffs' THEN
  PERFORM 1 FROM flux.offers o JOIN flux.postings p ON p.offer_id=o.id JOIN flux.reservations r ON r.id=o.reservation_id JOIN flux.stock s ON s.id=r.stock_id
   WHERE p.id=NEW.posting_id AND o.state IN ('approved','issued') AND o.expires_at>GREATEST(NEW.handed_at,clock_timestamp()) AND r.released_at IS NULL AND r.expires_at>clock_timestamp() AND s.available AND s.price=o.price FOR UPDATE OF o,r,s;
  IF NOT FOUND THEN RAISE EXCEPTION 'stale offer or unavailable stock'; END IF;
  IF (SELECT count(DISTINCT a.locale) FROM flux.artifacts a JOIN flux.postings p ON p.id=a.posting_id JOIN flux.files f ON f.id=a.file_id WHERE a.posting_id=NEW.posting_id AND a.terms_digest=p.digest AND f.scan_state='cleared')<>2 OR (SELECT count(DISTINCT file_id) FROM flux.artifacts WHERE posting_id=NEW.posting_id)<>2 THEN RAISE EXCEPTION 'cleared matching English and Arabic copies required'; END IF;
  IF EXISTS(SELECT FROM flux.postings p JOIN flux.offers o ON o.id=p.offer_id WHERE p.id=NEW.posting_id AND o.settlement>0 AND (SELECT outcome FROM flux.finance_reviews WHERE offer_id=o.id ORDER BY checked_at DESC,id DESC LIMIT 1) IS DISTINCT FROM 'verified') THEN RAISE EXCEPTION 'settlement review required'; END IF;
  IF EXISTS(SELECT FROM flux.postings p JOIN flux.offers o ON o.id=p.offer_id JOIN flux.finance_plans fp ON fp.offer_id=o.id LEFT JOIN flux.installments i ON i.finance_plan_id=fp.id WHERE p.id=NEW.posting_id GROUP BY fp.id,o.id HAVING fp.deposit>o.balance OR fp.total_due<>o.balance-fp.deposit+fp.charges OR count(i.id)<>fp.months OR max(i.sequence_no)<>fp.months OR sum(i.amount)<>fp.total_due) THEN RAISE EXCEPTION 'schedule mismatch'; END IF;
 ELSIF TG_TABLE_NAME='responses' THEN
  IF NEW.outcome='accepted' AND NOT EXISTS(SELECT FROM flux.handoffs h JOIN flux.postings p ON p.id=h.posting_id JOIN flux.offers o ON o.id=p.offer_id WHERE h.id=NEW.handoff_id AND o.state='issued' AND NEW.event_at>=h.handed_at AND o.expires_at>GREATEST(NEW.event_at,clock_timestamp()) FOR UPDATE OF o) THEN RAISE EXCEPTION 'acceptance not current'; END IF;
 ELSIF TG_TABLE_NAME='deliveries' THEN
  PERFORM 1 FROM flux.responses x JOIN flux.handoffs h ON h.id=x.handoff_id JOIN flux.postings p ON p.id=h.posting_id JOIN flux.offers o ON o.id=p.offer_id JOIN flux.cases c ON c.id=o.case_id JOIN flux.files f ON f.id=NEW.proof_id JOIN flux.reservations r ON r.id=o.reservation_id JOIN flux.stock s ON s.id=r.stock_id WHERE x.id=NEW.response_id AND x.outcome='accepted' AND NOT h.simulated AND o.case_id=NEW.case_id AND c.state='accepted' AND o.state='accepted' AND f.scan_state='cleared' AND NEW.delivered_at>=x.event_at AND (o.settlement=0 OR NEW.clearance_ref IS NOT NULL) AND r.released_at IS NULL AND r.expires_at>clock_timestamp() AND s.available AND s.price=o.price FOR UPDATE OF o,c,r,s;
  IF NOT FOUND THEN RAISE EXCEPTION 'delivery requires same case, real acceptance, clearance, stock and proof'; END IF;
  UPDATE flux.stock SET available=false WHERE id=(SELECT r.stock_id FROM flux.reservations r JOIN flux.offers o ON o.reservation_id=r.id WHERE o.case_id=NEW.case_id AND o.state='accepted');
  UPDATE flux.reservations SET released_at=NEW.delivered_at WHERE case_id=NEW.case_id AND released_at IS NULL;
  UPDATE flux.cases SET state='finalized',closed_at=NEW.delivered_at,revision=revision+1 WHERE id=NEW.case_id;
 END IF;
 RETURN NEW;
END $$;
CREATE FUNCTION flux.guard_funds() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE cap numeric; inv uuid; used numeric;
BEGIN
 IF TG_TABLE_NAME='collections' THEN
  SELECT a.invoice_id INTO inv FROM flux.payment_attempts a JOIN flux.provider_events e ON e.payment_id=a.id AND e.provider=a.provider WHERE a.id=NEW.attempt_id AND e.id=NEW.event_id AND a.amount=NEW.amount AND a.currency=NEW.currency AND a.state='succeeded' AND e.state='verified' FOR UPDATE OF a,e;
  SELECT total INTO cap FROM flux.invoices WHERE id=inv AND currency=NEW.currency AND posted_at IS NOT NULL FOR UPDATE;
  SELECT COALESCE(sum(c.amount),0) INTO used FROM flux.collections c JOIN flux.payment_attempts a ON a.id=c.attempt_id WHERE a.invoice_id=inv;
  IF cap IS NULL OR used+NEW.amount>cap THEN RAISE EXCEPTION 'unmatched or excess collection'; END IF;
 ELSIF TG_TABLE_NAME='credit_notes' THEN
  SELECT total INTO cap FROM flux.invoices WHERE id=NEW.invoice_id AND currency=NEW.currency AND posted_at IS NOT NULL FOR UPDATE;
  IF cap IS NULL OR NEW.amount+(SELECT COALESCE(sum(amount),0) FROM flux.credit_notes WHERE invoice_id=NEW.invoice_id)>cap THEN RAISE EXCEPTION 'invalid credit'; END IF;
 ELSIF TG_TABLE_NAME='refunds' THEN
  IF TG_OP='UPDATE' AND (OLD.state IN ('settled','failed') OR (to_jsonb(NEW)-'state'-'provider_ref') IS DISTINCT FROM (to_jsonb(OLD)-'state'-'provider_ref')) THEN RAISE EXCEPTION 'immutable refund basis'; END IF;
  SELECT c.amount,a.invoice_id INTO cap,inv FROM flux.collections c JOIN flux.payment_attempts a ON a.id=c.attempt_id WHERE c.id=NEW.collection_id AND c.currency=NEW.currency FOR UPDATE OF c;
  IF cap IS NULL OR NEW.amount+(SELECT COALESCE(sum(amount),0) FROM flux.refunds WHERE collection_id=NEW.collection_id AND id<>NEW.id AND state<>'failed')>cap THEN RAISE EXCEPTION 'refund exceeds collection'; END IF;
  SELECT amount INTO cap FROM flux.credit_notes WHERE id=NEW.credit_id AND invoice_id=inv AND currency=NEW.currency FOR UPDATE;
  IF cap IS NULL OR NEW.amount+(SELECT COALESCE(sum(amount),0) FROM flux.refunds WHERE credit_id=NEW.credit_id AND id<>NEW.id AND state<>'failed')>cap THEN RAISE EXCEPTION 'credit mismatch or exceeded'; END IF;
 ELSIF TG_TABLE_NAME='ledger_sources' THEN
  SELECT a.invoice_id INTO inv FROM flux.collections c JOIN flux.payment_attempts a ON a.id=c.attempt_id WHERE c.id=NEW.collection_id;
  IF NEW.credit_id IS NOT NULL THEN SELECT invoice_id INTO inv FROM flux.credit_notes WHERE id=NEW.credit_id; END IF;
  IF NEW.refund_id IS NOT NULL THEN SELECT c.invoice_id INTO inv FROM flux.credit_notes c JOIN flux.refunds r ON r.credit_id=c.id WHERE r.id=NEW.refund_id AND r.state='settled'; END IF;
  IF NOT EXISTS(SELECT FROM flux.journals WHERE id=NEW.journal_id AND invoice_id=inv) THEN RAISE EXCEPTION 'journal source mismatch'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE FUNCTION flux.guard_quota() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN
  IF NEW.state<>'reserved' OR NEW.expires_at<=clock_timestamp() THEN RAISE EXCEPTION 'invalid hold'; END IF;
  UPDATE flux.quota_buckets SET reserved=reserved+NEW.units WHERE id=NEW.bucket_id AND reserved+consumed+NEW.units<=capacity AND current_date>=period_start AND current_date<period_end;
 ELSE
  IF OLD.state<>'reserved' OR NEW.state NOT IN ('released','committed') OR (to_jsonb(OLD)-'state') IS DISTINCT FROM (to_jsonb(NEW)-'state') OR (NEW.state='committed' AND OLD.expires_at<=clock_timestamp()) THEN RAISE EXCEPTION 'invalid quota transition'; END IF;
  UPDATE flux.quota_buckets SET reserved=reserved-NEW.units,consumed=consumed+CASE WHEN NEW.state='committed' THEN NEW.units ELSE 0 END WHERE id=NEW.bucket_id;
 END IF;
 IF NOT FOUND THEN RAISE EXCEPTION 'quota unavailable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER v11_guard_exchange_adjustments BEFORE INSERT OR UPDATE ON flux.adjustments FOR EACH ROW EXECUTE FUNCTION flux.guard_exchange();
CREATE TRIGGER v11_guard_exchange_calculation_traces BEFORE INSERT OR UPDATE ON flux.calculation_traces FOR EACH ROW EXECUTE FUNCTION flux.guard_exchange();
CREATE TRIGGER v11_guard_exchange_analysis_decisions BEFORE INSERT OR UPDATE ON flux.analysis_decisions FOR EACH ROW EXECUTE FUNCTION flux.guard_exchange();
CREATE TRIGGER v11_guard_exchange_finance_reviews BEFORE INSERT OR UPDATE ON flux.finance_reviews FOR EACH ROW EXECUTE FUNCTION flux.guard_exchange();
CREATE TRIGGER v11_guard_exchange_approval_tasks BEFORE INSERT OR UPDATE ON flux.approval_tasks FOR EACH ROW EXECUTE FUNCTION flux.guard_exchange();
CREATE TRIGGER v11_guard_exchange_handoffs BEFORE INSERT OR UPDATE ON flux.handoffs FOR EACH ROW EXECUTE FUNCTION flux.guard_exchange();
CREATE TRIGGER v11_guard_exchange_responses BEFORE INSERT OR UPDATE ON flux.responses FOR EACH ROW EXECUTE FUNCTION flux.guard_exchange();
CREATE TRIGGER v11_guard_exchange_deliveries AFTER INSERT OR UPDATE ON flux.deliveries FOR EACH ROW EXECUTE FUNCTION flux.guard_exchange();
CREATE TRIGGER v11_guard_funds_collections BEFORE INSERT OR UPDATE ON flux.collections FOR EACH ROW EXECUTE FUNCTION flux.guard_funds();
CREATE TRIGGER v11_guard_funds_credit_notes BEFORE INSERT OR UPDATE ON flux.credit_notes FOR EACH ROW EXECUTE FUNCTION flux.guard_funds();
CREATE TRIGGER v11_guard_funds_refunds BEFORE INSERT OR UPDATE ON flux.refunds FOR EACH ROW EXECUTE FUNCTION flux.guard_funds();
CREATE TRIGGER v11_guard_funds_ledger_sources BEFORE INSERT OR UPDATE ON flux.ledger_sources FOR EACH ROW EXECUTE FUNCTION flux.guard_funds();
CREATE TRIGGER v11_guard_quota_usage_holds AFTER INSERT OR UPDATE ON flux.usage_holds FOR EACH ROW EXECUTE FUNCTION flux.guard_quota();
CREATE TRIGGER v11_immutable_record_case_events BEFORE UPDATE OR DELETE ON flux.case_events FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_identity_events BEFORE UPDATE OR DELETE ON flux.identity_events FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_document_events BEFORE UPDATE OR DELETE ON flux.document_events FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_calculation_traces BEFORE UPDATE OR DELETE ON flux.calculation_traces FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_customer_merges BEFORE UPDATE OR DELETE ON flux.customer_merges FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_inspection_reviews BEFORE UPDATE OR DELETE ON flux.inspection_reviews FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_analysis_decisions BEFORE UPDATE OR DELETE ON flux.analysis_decisions FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_finance_reviews BEFORE UPDATE OR DELETE ON flux.finance_reviews FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_subscription_events BEFORE UPDATE OR DELETE ON flux.subscription_events FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_collections BEFORE UPDATE OR DELETE ON flux.collections FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_credit_notes BEFORE UPDATE OR DELETE ON flux.credit_notes FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_ledger_sources BEFORE UPDATE OR DELETE ON flux.ledger_sources FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_disposal_events BEFORE UPDATE OR DELETE ON flux.disposal_events FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_source_revisions BEFORE UPDATE OR DELETE ON flux.source_revisions FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_artifacts BEFORE UPDATE OR DELETE ON flux.artifacts FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_handoffs BEFORE UPDATE OR DELETE ON flux.handoffs FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_responses BEFORE UPDATE OR DELETE ON flux.responses FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_adjustments BEFORE UPDATE OR DELETE ON flux.adjustments FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_installments BEFORE UPDATE OR DELETE ON flux.installments FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_finance_plans BEFORE UPDATE OR DELETE ON flux.finance_plans FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_usage_holds BEFORE DELETE ON flux.usage_holds FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE TRIGGER v11_immutable_record_refunds BEFORE DELETE ON flux.refunds FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
CREATE FUNCTION flux.invoice_v11() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE final_at timestamptz;
BEGIN
 IF TG_TABLE_NAME='invoice_lines' THEN
  IF TG_OP='UPDATE' AND NEW.invoice_id<>OLD.invoice_id THEN RAISE EXCEPTION 'cannot move line'; END IF;
  SELECT posted_at INTO final_at FROM flux.invoices WHERE id=CASE WHEN TG_OP='DELETE' THEN OLD.invoice_id ELSE NEW.invoice_id END FOR UPDATE;
  IF NOT FOUND OR final_at IS NOT NULL THEN RAISE EXCEPTION 'posted or absent invoice'; END IF;
 ELSE
  IF TG_OP<>'INSERT' AND OLD.posted_at IS NOT NULL THEN
   IF TG_OP='DELETE' OR (to_jsonb(OLD)-'state') IS DISTINCT FROM (to_jsonb(NEW)-'state') THEN RAISE EXCEPTION 'posted invoice locked'; END IF;
  ELSIF TG_OP<>'DELETE' AND NEW.posted_at IS NOT NULL THEN
   IF TG_OP='INSERT' OR (SELECT sum(amount) FROM flux.invoice_lines WHERE invoice_id=NEW.id) IS DISTINCT FROM NEW.total THEN RAISE EXCEPTION 'invoice lines must reconcile'; END IF;
  END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER v11_invoice_lock BEFORE INSERT OR UPDATE OR DELETE ON flux.invoices FOR EACH ROW EXECUTE FUNCTION flux.invoice_v11();
CREATE TRIGGER v11_line_lock BEFORE INSERT OR UPDATE OR DELETE ON flux.invoice_lines FOR EACH ROW EXECUTE FUNCTION flux.invoice_v11();
CREATE FUNCTION flux.payment_lock() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS(SELECT FROM flux.collections WHERE attempt_id=OLD.id) THEN RAISE EXCEPTION 'settled attempt locked'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER v11_payment_lock BEFORE UPDATE OR DELETE ON flux.payment_attempts FOR EACH ROW EXECUTE FUNCTION flux.payment_lock();
CREATE TRIGGER v11_event_lock BEFORE UPDATE OR DELETE ON flux.provider_events FOR EACH ROW EXECUTE FUNCTION flux.immutable_record();
