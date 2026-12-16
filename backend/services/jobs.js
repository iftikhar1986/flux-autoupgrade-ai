const { randomUUID } = require("crypto");
const { Op } = require("sequelize");
const { ensure } = require("./plans");
const { scopedData } = require("../security");
async function enqueue(c, type, id, data) {
  const j = await c.add("outbox", {
    event_type: type,
    entity_id: id,
    operation_key: type + ":" + id,
    revision: 1,
    payload: { ...data, actor: c.actor },
    available_at: new Date(),
    state: "queued",
    attempts: 0,
  });
  return { id, jobId: j.id, status: "queued", state: "queued", revision: 1 };
}
async function scope(raw, actor = randomUUID()) {
  const brand = await raw.one("brands", { code: "SK", enabled: true }),
    bb =
      brand &&
      (await raw.one("branch_brands", { brand_id: brand.id, enabled: true }));
  ensure(
    bb && (await raw.one("tenants", { enabled: true })),
    "Inactive worker workspace",
  );
  return scopedData(raw, bb, { id: actor });
}
async function claim(store) {
  return store.tx(async (raw) => {
    const d = await scope(raw),
      now = new Date();
    const [j] = await d.all(
      "outbox",
      {
        [Op.or]: [
          { state: "queued", available_at: { [Op.lte]: now } },
          { state: "running", lease_until: { [Op.lte]: now } },
        ],
      },
      {
        order: [["available_at", "ASC"]],
        limit: 1,
        lock: true,
        skipLocked: true,
      },
    );
    if (!j) return null;
    if (j.state === "running") {
      const prev = await d.one(
        "job_attempts",
        { outbox_id: j.id, status: "running" },
        true,
      );
      if (prev) await d.update("job_attempts", prev.id, { status: "expired" });
      if (j.attempts % 3 === 0) {
        await d.update("outbox", j.id, { state: "failed", lease_until: null });
        await require("./communications").alert(d, j);
        return null;
      }
    }
    const lease_until = new Date(+now + 60000),
      lease_token = randomUUID();
    await d.update("outbox", j.id, {
      state: "running",
      attempts: j.attempts + 1,
      lease_until,
    });
    return d.add("job_attempts", {
      outbox_id: j.id,
      attempt_no: j.attempts + 1,
      lease_token,
      lease_until,
      status: "running",
      started_at: now,
    });
  });
}
async function finish(store, ticket, failure = false) {
  return store.tx(async (raw) => {
    const d = await scope(raw),
      j = await d.one("outbox", { id: ticket.outbox_id }, true);
    const attempt = await d.one(
      "job_attempts",
      { id: ticket.id, lease_token: ticket.lease_token, status: "running" },
      true,
    );
    ensure(
      attempt &&
        j.state === "running" &&
        j.attempts === attempt.attempt_no &&
        j.lease_until > new Date(),
      "Lease lost",
    );
    let state,
      result = {};
    if (failure) {
      state = j.attempts % 3 === 0 ? "failed" : "queued";
      if (state === "failed") await require("./communications").alert(d, j);
    } else {
      const fn = {
        report: require("./reports").render,
        mail: require("./communications").mail,
        billing: require("./plans").bill,
      }[j.event_type];
      ensure(
        typeof fn === "function" &&
          (await d.one("memberships", { id: j.payload.actor, enabled: true })),
        "Invalid worker context",
      );
      if (j.event_type === "report") await require("./plans").rights(d);
      result = await fn(
        await scope(raw, j.payload.actor),
        j,
        ticket.lease_token,
      );
      ensure(j.lease_until > new Date(), "Lease expired");
      state = "complete";
    }
    await d.update("job_attempts", attempt.id, {
      status: failure ? "failed" : "complete",
      error_code: failure ? "PROCESSING_FAILED" : null,
    });
    await d.update("outbox", j.id, {
      state,
      lease_until: null,
      available_at: new Date(Date.now() + 5000),
      payload: { ...j.payload, result },
    });
    await d.add("audit_events", {
      actor_ref: "worker",
      branch_ref: d.branch,
      action: j.event_type,
      resource_type: "outbox",
      resource_id: j.id,
      correlation_id: j.id,
      reason: "Background processing",
      change_set: { state, attempt: j.attempts },
    });
    return state;
  });
}
async function run(store) {
  const t = await claim(store);
  if (!t) return false;
  try {
    await finish(store, t);
  } catch (e) {
    if (process.env.FLUX_TEST) console.error(e.message);
    await finish(store, t, true);
  }
  return true;
}
function start(store) {
  let stopped = false;
  const cycle = async () => {
    if (stopped) return;
    let wait = 1200;
    try {
      if (await run(store)) wait = 15;
    } catch {
      console.error("Worker temporarily unavailable");
    }
    if (!stopped) setTimeout(cycle, wait).unref();
  };
  cycle();
  return () => {
    stopped = true;
  };
}
async function retry(c) {
  const j = await c.get("outbox");
  c.check(
    j.state === "failed" && c.b.step === j.event_type && c.b.reason.trim(),
    "Select a failed job and its matching step",
  );
  await c.record("recovery", j.id, { reason: c.b.reason });
  await c.update("outbox", j.id, {
    state: "queued",
    available_at: new Date(),
    revision: j.revision + 1,
  });
  return {
    id: j.id,
    jobId: j.id,
    status: "queued",
    revision: j.revision + 1,
    state: "queued",
  };
}
module.exports = { enqueue, claim, finish, run, start, retry };
