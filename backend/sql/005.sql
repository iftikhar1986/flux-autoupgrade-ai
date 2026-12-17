CREATE UNIQUE INDEX unique_review_transition ON flux_api.records(tenant_id,branch_id,parent_id,kind) WHERE kind IN ('decision','applied');
CREATE INDEX workflow_job_queue ON flux.outbox(tenant_id,state,available_at);
