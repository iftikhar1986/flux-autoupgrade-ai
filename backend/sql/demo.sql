SELECT set_config('flux.tenant','00000000-0000-4000-8000-000000000001',true),set_config('flux.branch','00000000-0000-4000-8000-000000000002',true);
INSERT INTO flux.tenants(id,slug,name,enabled) VALUES(current_setting('flux.tenant')::uuid,'flux-synthetic','Synthetic dealer',true);
INSERT INTO flux.branches(id,tenant_id,code,name,timezone) VALUES(current_setting('flux.branch')::uuid,current_setting('flux.tenant')::uuid,'LAB','Training','Asia/Qatar');
INSERT INTO flux.users(tenant_id,issuer,subject,display_name,enabled,auth_version) SELECT id,'synthetic',x,x,true,1 FROM flux.tenants CROSS JOIN (VALUES ('inspector'),('reviewer')) q(x) WHERE slug='flux-synthetic';
INSERT INTO flux.memberships(tenant_id,branch_id,user_id,enabled) SELECT tenant_id,current_setting('flux.branch')::uuid,id,true FROM flux.users WHERE tenant_id=current_setting('flux.tenant')::uuid;
INSERT INTO flux.vehicles(tenant_id,vehicle_key,make,model,model_year,trim_code) VALUES(current_setting('flux.tenant')::uuid,'TEST-001','Skoda','Kodiaq',2022,'DEMO');
