const { randomUUID } = require("crypto");
const D = require("decimal.js");
function ensure(ok, msg, status = 409) {
  if (!ok) throw Object.assign(Error(msg), { status });
}
async function rights(d, feature = "trade") {
  const now = new Date(),
    subs = (await d.all("subscriptions", { state: "active" })).filter(
      (s) => s.starts_at <= now && s.ends_at > now,
    );
  ensure(subs.length === 1, "No unique active subscription", 403);
  const sub = subs[0],
    plan = await d.one("plans", { id: sub.plan_id });
  const rights = (
    await d.all("entitlements", { subscription_id: sub.id, feature })
  ).filter((x) => x.valid_from <= now && x.valid_until > now);
  ensure(
    plan?.features?.[feature] === true &&
      rights.length === 1 &&
      rights[0].allowance > 0,
    "Feature disabled",
    403,
  );
  return { sub, plan, right: rights[0] };
}
async function reserve(d, key) {
  const { right } = await rights(d);
  const current = await d.one("usage_holds", { operation_key: key }, true);
  if (current) {
    ensure(
      current.units === 1 && current.state !== "released",
      "Usage key conflict",
    );
    return current;
  }
  const today = new Date().toISOString().slice(0, 10);
  const buckets = (
    await d.all("quota_buckets", { entitlement_id: right.id }, { lock: true })
  ).filter((x) => x.period_start <= today && x.period_end > today);
  const bucket = buckets[0];
  ensure(
    buckets.length === 1 &&
      bucket.reserved + bucket.consumed <
        Math.min(bucket.capacity, right.allowance),
    "Case quota exhausted",
    429,
  );
  return d.add("usage_holds", {
    bucket_id: bucket.id,
    operation_key: key,
    units: 1,
    state: "reserved",
    expires_at: new Date(Date.now() + 60000),
  });
}
async function settle(d, hold, state) {
  const row = await d.one("usage_holds", { id: hold.id }, true);
  if (row.state === state) return row;
  ensure(
    row.state === "reserved" && ["committed", "released"].includes(state),
    "Invalid usage state",
  );
  const bucket = await d.one("quota_buckets", { id: row.bucket_id });
  await d.update("usage_holds", row.id, { state });
  return d.add("usage_events", {
    entitlement_id: bucket.entitlement_id,
    operation_key: row.operation_key,
    units: row.units,
    state,
    event_at: new Date(),
  });
}
async function renew(c) {
  const { sub, plan } = await rights(c);
  c.check(plan.id === c.b.planId, "Plan changes require a new agreement");
  const period = sub.ends_at.toISOString().slice(0, 10);
  const start = new Date(period),
    end = new Date(start);
  end.setUTCMonth(start.getUTCMonth() + 1, 1);
  end.setUTCDate(
    Math.min(
      start.getUTCDate(),
      new Date(
        Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0),
      ).getUTCDate(),
    ),
  );
  const run = await c.add("billing_runs", {
    subscription_id: sub.id,
    period_start: period,
    period_end: end.toISOString().slice(0, 10),
    state: "queued",
  });
  return require("./jobs").enqueue(c, "billing", run.id, {
    planId: plan.id,
    revision: sub.revision,
  });
}
async function bill(d, j, lease) {
  const run = await d.one("billing_runs", { id: j.entity_id }, true),
    sub = await d.one("subscriptions", { id: run.subscription_id }, true);
  const plan = await d.one("plans", { id: sub.plan_id }),
    account = await d.one("billing_accounts", { account_ref: "training" });
  ensure(
    sub.revision === j.payload.revision &&
      sub.state === "active" &&
      sub.plan_id === j.payload.planId &&
      plan.currency === account.currency,
    "Stale billing request",
  );
  const total = new D(plan.monthly_fee).toFixed(2);
  const invoice = await d.add("invoices", {
    billing_run_id: run.id,
    account_id: account.id,
    kind: "renewal",
    invoice_no: randomUUID(),
    currency: plan.currency,
    total,
    state: "draft",
  });
  await d.add("invoice_lines", {
    invoice_id: invoice.id,
    line_no: 1,
    description: "Monthly subscription",
    amount: total,
  });
  const free = plan.code === "TRAINING" && new D(total).isZero();
  if (free) {
    await d.update("invoices", invoice.id, {
      state: "posted",
      posted_at: new Date(),
    });
    const revision = sub.revision + 1;
    await d.add("subscription_events", {
      subscription_id: sub.id,
      revision,
      prior_state: sub.state,
      next_state: "active",
      effective_at: new Date(),
      plan_id: plan.id,
      period_start: run.period_start,
      period_end: run.period_end,
      source_key: j.id,
    });
    await d.update("subscriptions", sub.id, {
      revision,
      ends_at: new Date(run.period_end),
    });
    for (const e of await d.all("entitlements", { subscription_id: sub.id })) {
      if (e.valid_until.getTime() !== sub.ends_at.getTime() || !e.allowance)
        continue;
      await d.update("entitlements", e.id, {
        valid_until: new Date(run.period_end),
      });
      await d.add("quota_buckets", {
        entitlement_id: e.id,
        period_start: run.period_start,
        period_end: run.period_end,
        capacity: e.allowance,
        reserved: 0,
        consumed: 0,
      });
    }
  } else
    await d.add("reconciliation_items", {
      invoice_id: invoice.id,
      reason: "Review contract and taxes before collection",
      state: "open",
    });
  const state = free ? "renewed" : "review";
  await d.update("billing_runs", run.id, { state });
  await d.add("billing_checkpoints", {
    run_id: run.id,
    step: "invoice",
    attempt_no: j.attempts,
    lease_token: lease,
    lease_until: j.lease_until,
    status: state,
    result: { invoiceId: invoice.id },
  });
  return { invoiceId: invoice.id, total, state };
}
module.exports = { ensure, rights, reserve, settle, renew, bill };
