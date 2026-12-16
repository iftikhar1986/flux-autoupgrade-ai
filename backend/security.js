const firstRow = require("./first-row");
const { Op, literal } = require("sequelize");
const { randomUUID } = require("node:crypto");
const ops = require("./contracts");
const allowed = (op, code) =>
  ["Self", "Requester or X", "Scoped owner"].includes(op.roles) ||
  op.roles.split(", ").includes(code);
const digest = require("./digest");
function requireAccess(ok, status = 403) {
  if (!ok)
    throw Object.assign(
      Error(
        status === 401
          ? "Sign in again"
          : status === 404
            ? "Record unavailable"
            : "Access denied",
      ),
      { status },
    );
}
const active = (row, start, end, now) =>
  row && row[start] <= now && (!row[end] || row[end] > now);
async function bind(d, bb, n, id) {
  await d.query(
    "INSERT INTO flux_api.bindings(tenant_id,branch_id,branch_brand_id,entity,resource_id) VALUES ($1,$2,$3,$4,$5)",
    [d.tenant, d.branch, bb, n, id],
  );
}
// Only the identity resolver can use raw helpers. Business handlers get scoped methods.
function scopedData(d, bb, m) {
  const access = (n, w) => {
    const clauses = [w];
    if (n === "tenants") clauses.push({ id: d.tenant });
    else if (n === "branches") clauses.push({ id: d.branch });
    else if (n === "brands") clauses.push({ id: bb.brand_id });
    else if (n === "branch_brands") clauses.push({ id: bb.id, enabled: true });
    else if (n === "brand_access") clauses.push({ branch_brand_id: bb.id });
    else if (
      !["roles", "role_permissions", "plans", "subscriptions"].includes(n)
    ) {
      requireAccess(
        Object.hasOwn(d.models, n) &&
          /^[a-z_]+$/.test(n) &&
          /^[a-f0-9-]{36}$/.test(bb.id),
      );
      clauses.push({
        id: {
          [Op.in]: literal(
            "(SELECT resource_id FROM flux_api.bindings WHERE entity='" +
              n +
              "' AND branch_brand_id='" +
              bb.id +
              "')",
          ),
        },
      });
    }
    if (n === "notifications") clauses.push({ recipient_id: m.id });
    if (n === "drafts") clauses.push({ owner_id: m.id });
    if (n === "request_keys") clauses.push({ actor_id: m.id });
    return { [Op.and]: clauses };
  };
  const all = (n, w = {}, opts = {}) => d.all(n, access(n, w), opts);
  const one = firstRow(all);
  async function add(n, data) {
    const row = await d.add(n, data);
    await bind(d, bb.id, n, row.id);
    return row;
  }
  async function update(n, id, data) {
    requireAccess(await one(n, { id }, true), 404);
    return d.update(n, id, data);
  }
  return { tenant: d.tenant, branch: d.branch, all, one, add, update };
}
async function workspace(d, m, role, bbId, now, op) {
  const bb = await d.one("branch_brands", { id: bbId, enabled: true });
  requireAccess(
    bb && (await d.one("brands", { id: bb.brand_id, enabled: true })),
  );
  const grants = await d.all("role_grants", {
    membership_id: m.id,
    role_id: role.id,
  });
  requireAccess(grants.some((g) => active(g, "starts_at", "ends_at", now)));
  const brand = await d.all("brand_access", {
    membership_id: m.id,
    branch_brand_id: bb.id,
  });
  requireAccess(brand.some((g) => active(g, "valid_from", "valid_to", now)));
  const scope = await d.one("scope_grants", {
    membership_id: m.id,
    resource_type: "branch_brand",
    resource_id: bb.id,
    action: op.operationId,
  });
  requireAccess(scope && (!scope.expires_at || scope.expires_at > now));
  requireAccess(
    allowed(op, role.code) &&
      (await d.one("role_permissions", {
        role_id: role.id,
        action: op.operationId,
      })),
  );
  const [limit] = await d.all(
    "records",
    { kind: "role-limit", parent_id: role.id },
    { order: [["created_at", "DESC"]], limit: 1 },
  );
  if (limit && op.roles !== "Self")
    requireAccess(limit.payload.actions.includes(op.operationId));
  return bb;
}
async function login(d, code, token) {
  const u = await d.one("users", {
    issuer: "local",
    subject: code,
    enabled: true,
  });
  const m = u && (await d.one("memberships", { user_id: u.id, enabled: true }));
  const role = await d.one("roles", { code });
  const brand = await d.one("brands", { code: "SK", enabled: true });
  const link =
    brand &&
    (await d.one("branch_brands", { brand_id: brand.id, enabled: true }));
  requireAccess(
    m && role && link && (await d.one("tenants", { enabled: true })),
  );
  const bb = await workspace(d, m, role, link.id, new Date(), ops[0]);
  const { one, all, add } = scopedData(d, bb, m);
  const session = await add("sessions", {
    user_id: u.id,
    token_hash: digest(token),
    expires_at: new Date(Date.now() + 3600000),
    auth_version: u.auth_version,
  });
  await add("records", {
    kind: "session",
    actor_id: m.id,
    parent_id: session.id,
    payload: { roleId: role.id, bb: bb.id },
  });
  await add("audit_events", {
    actor_ref: m.id,
    branch_ref: d.branch,
    action: "login",
    resource_type: "session",
    resource_id: session.id,
    correlation_id: randomUUID(),
    reason: "Training login",
    change_set: {},
  });
  const permissions = await d.all("role_permissions", { role_id: role.id });
  const grants = await d.all("scope_grants", {
    membership_id: m.id,
    resource_type: "branch_brand",
    resource_id: bb.id,
  });
  const context = {
    actions: ops
      .filter(
        (op) =>
          allowed(op, code) &&
          permissions.some((p) => p.action === op.operationId) &&
          grants.some(
            (g) =>
              g.action === op.operationId &&
              (!g.expires_at || g.expires_at > new Date()),
          ),
      )
      .map((op) => op.operationId),
  };
  if ("SIMFV".includes(code)) {
    context.policyId = (await one("policies"))?.id;
    context.campaignId = (await one("campaigns"))?.id;
    context.stockId = (await one("stock"))?.id;
  }
  if (["S", "I"].includes(code))
    context.sampleFiles = (
      await all(
        "files",
        { storage_version: "fixture" },
        { order: [["object_key", "ASC"]] },
      )
    ).map((x) => x.id);
  return {
    token,
    csrf: digest("csrf" + token),
    role: code,
    tenant: d.tenant,
    branch: d.branch,
    membershipId: m.id,
    brandId: bb.brand_id,
    ...context,
  };
}
async function authorize(raw, token, i, q, b) {
  const op = ops[i],
    now = new Date();
  const session = await raw.one(
    "sessions",
    { token_hash: digest(token), revoked_at: null },
    op.method !== "GET",
  );
  requireAccess(session && session.expires_at > now, 401);
  const u = await raw.one("users", {
    id: session.user_id,
    enabled: true,
    auth_version: session.auth_version,
    issuer: "local",
  });
  const m =
    u && (await raw.one("memberships", { user_id: u.id, enabled: true }));
  requireAccess(m && (await raw.one("tenants", { enabled: true })));
  const binding = await raw.one("records", {
    parent_id: session.id,
    kind: "session",
    actor_id: m.id,
  });
  requireAccess(binding, 401);
  const role = await raw.one("roles", { id: binding.payload.roleId });
  requireAccess(role);
  if ([2, 15].includes(i))
    throw Object.assign(Error("Provider disabled"), { status: 501 });
  const bb = await workspace(raw, m, role, binding.payload.bb, now, op);
  const d = scopedData(raw, bb, m);
  requireAccess(await d.one("sessions", { id: session.id }), 401);
  requireAccess(
    (!b.branchId || b.branchId === d.branch) &&
      (!b.brandId || b.brandId === bb.brand_id),
  );
  if (i === 4) requireAccess(b.membershipId === m.id);
  if (i >= 16) await require("./services/plans").rights(d);
  for (const name of [
    "tenant",
    "branch",
    "role",
    "user",
    "membership",
    "brand",
    "scope",
  ]) {
    requireAccess(
      !q.get("x-" + name + "-id") &&
        !q.get("x-" + name) &&
        !Object.hasOwn(q.query, name + "Id") &&
        !Object.hasOwn(q.query, name),
    );
  }
  const refs = {
    customerId: "customers",
    vehicleId: "vehicles",
    campaignId: "campaigns",
    policyId: "policies",
    stockId: "stock",
    roleId: "roles",
    planId: "plans",
    membershipId: "memberships",
    inspectionId: "inspections",
    caseId: "cases",
    referenceId: "market_refs",
    proofId: "files",
    approvalId: "approvals",
    reservationId: "reservations",
    financeReviewId: "records",
    postingId: "postings",
    handoffId: "handoffs",
    fileId: "files",
  };
  for (const [field, n] of Object.entries(refs))
    if (b[field]) requireAccess(await d.one(n, { id: b[field] }), 404);
  if (role.code === "S" && op.method !== "GET") {
    let caseId = b.caseId;
    if ([48].includes(i)) caseId = q.params.id;
    if ([80, 92, 93].includes(i)) {
      const offer = await d.one("offers", { id: q.params.id });
      requireAccess(offer, 404);
      caseId = offer.case_id;
    }
    if (caseId)
      requireAccess(await d.one("cases", { id: caseId, owner_id: m.id }), 404);
  }
  return { d, session, u, m, role };
}
module.exports = { scopedData, allowed, bind, login, authorize, requireAccess };
