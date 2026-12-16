const { parse } = require("csv-parse/sync");
const D = require("decimal.js");
const reviewers = {
  10: "A",
  19: "X",
  21: "X",
  25: "X",
  27: "X",
  39: "A",
  108: "M",
  110: "U",
  115: "M",
  116: "X",
};
async function request(c, type, target, data) {
  const x = await c.record("review", target, {
    type,
    data,
    reviewer: reviewers[type],
  });
  return { id: x.id, reviewId: x.id, revision: 1, state: "requested" };
}
async function consume(c, type) {
  const x = await c.get("records", c.b.reviewId);
  c.check(
    x.kind === "review" &&
      x.payload.type === type &&
      x.parent_id === c.id &&
      x.actor_id === c.actor,
    "Review mismatch",
    403,
  );
  const decision = await c.one("records", {
    kind: "decision",
    parent_id: x.id,
  });
  c.check(
    decision?.payload.decision === "approve" &&
      decision.actor_id !== c.actor &&
      !(await c.one("records", { kind: "applied", parent_id: x.id })),
    "Independent approval required",
  );
  await c.record("applied", x.id, {});
  return x.payload.data;
}
async function apply(c, x) {
  const { type, data: b } = x.payload,
    target = x.parent_id;
  const { add, one, get, update, check, record } = c;
  switch (type) {
    case 10:
      check(target === c.tenant && ["active", "suspended"].includes(b.status));
      await update("tenants", target, { enabled: b.status === "active" });
      break;
    case 116: {
      const user = await get("users", target);
      check(
        user.enabled && !["A", "X"].includes(user.subject),
        "Protected or inactive account",
        403,
      );
      await update("users", target, {
        enabled: false,
        auth_version: user.auth_version + 1,
      });
      const sessions = await c.all("sessions", {
        user_id: target,
        revoked_at: null,
      });
      for (const session of sessions)
        await update("sessions", session.id, { revoked_at: new Date() });
      await add("identity_events", {
        user_id: target,
        kind: "disabled",
        actor_ref: c.actor,
        occurred_at: new Date(),
        reason: b.reason,
      });
      return { disabledUser: target, revoked: sessions.length };
    }
    case 21: {
      const role = await get("roles", b.roleId);
      check(
        !["X", "A"].includes(role.code),
        "Privileged accounts need separate provisioning",
      );
      const u = await add("users", {
        issuer: "invited",
        subject: b.identityRef,
        display_name: "Pending identity verification",
        enabled: false,
        auth_version: 1,
      });
      const member = await add("memberships", {
        user_id: u.id,
        enabled: false,
      });
      await add("role_grants", {
        membership_id: member.id,
        role_id: b.roleId,
        grantor_id: c.u.id,
        starts_at: new Date(),
      });
      return { membershipId: member.id, activation: "identity_required" };
    }
    case 19: {
      const bb = await one("branch_brands", {
        brand_id: b.brandId,
        enabled: true,
      });
      check(bb && b.membershipId !== x.actor_id && b.membershipId !== c.actor);
      await add("brand_access", {
        membership_id: b.membershipId,
        branch_brand_id: bb.id,
        granted_by: c.actor,
        valid_from: b.effectiveAt,
      });
      break;
    }
    case 25: {
      const role = await get("roles", target);
      check(!["A", "X"].includes(role.code), "Protected role");
      const permitted = (
        await c.all("role_permissions", { role_id: target })
      ).map((p) => p.action);
      check(
        b.actions.length && b.actions.every((a) => permitted.includes(a)),
        "Permissions exceed role",
      );
      await record("role-limit", target, { actions: b.actions });
      break;
    }
    case 27: {
      check(
        target !== x.actor_id &&
          target !== c.actor &&
          new Date(b.expiresAt) > new Date() &&
          new D(b.ceiling).gte(0) &&
          new D(b.ceiling).lte(150000),
      );
      const policy = await one("policies", { kind: "trade", revision: 1 });
      await get("memberships", target);
      const prior = await c.all("authority_limits", {
        membership_id: target,
        policy_id: policy.id,
      });
      const now = new Date();
      for (const row of prior)
        if (row.starts_at < now && row.ends_at > now)
          await update("authority_limits", row.id, { ends_at: now });
      await add("authority_limits", {
        membership_id: target,
        policy_id: policy.id,
        max_credit: b.ceiling,
        min_margin: 0,
        starts_at: now,
        ends_at: b.expiresAt,
        grantor_id: c.actor,
      });
      break;
    }
  }
  return {};
}
async function stage(c) {
  const { b, check } = c;
  const f = await c.get("files", b.fileId),
    blob = await c.one("records", {
      kind: "blob",
      parent_id: f.id,
      actor_id: c.actor,
    });
  check(
    blob &&
      blob.payload.purpose === "vehicle-csv" &&
      b.mappingVersion === 1 &&
      b.source === "vehicles",
    "Only your vehicle-csv upload is supported",
    422,
  );
  const bytes = Buffer.from(blob.payload.bytes, "base64");
  check(
    bytes.length <= 100000 && c.hash(bytes) === f.checksum,
    "Invalid data",
    422,
  );
  let rows;
  try {
    rows = parse(new TextDecoder("utf8", { fatal: true }).decode(bytes), {
      skip_empty_lines: true,
      max_record_size: 512,
    });
  } catch {
    check(false, "Invalid CSV", 422);
  }
  check(
    rows.length > 1 &&
      rows.length <= 101 &&
      rows.shift().join(",") === "vehicleKey,make,model,year,trim",
    "Expected vehicleKey,make,model,year,trim",
    422,
  );
  const seen = new Set();
  const batch = await c.add("import_batches", {
    source: b.source,
    batch_key: f.checksum,
    digest: f.checksum,
    state: "staged",
  });
  for (const [i, row] of rows.entries()) {
    const key = row[0].toUpperCase();
    check(
      row.length === 5 &&
        row.every((x) => /^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,59}$/u.test(x)) &&
        /^\d{4}$/.test(row[3]) &&
        +row[3] >= 1886 &&
        +row[3] <= 2200 &&
        !seen.has(key) &&
        !(await c.one("vehicles", { vehicle_key: key })),
      "Invalid or duplicate row " + (i + 2),
      422,
    );
    seen.add(key);
    row[0] = key;
    await c.add("import_rows", {
      batch_id: batch.id,
      row_no: i + 1,
      source_key: key,
      revision: 1,
      disposition: "validated",
    });
  }
  const review = await request(c, 110, batch.id, { rows });
  return { id: batch.id, reviewId: review.id, state: "staged", revision: 1 };
}
module.exports = async (c) => {
  const { i, b, id, one, get, record, check, add, update, actor } = c;
  if (i === 116) await get("users");
  if (i === 117) {
    await get("customers");
    const holds = await c.all("retention_holds", {
      resource_type: "customer",
      resource_id: id,
      released_at: null,
    });
    const cases = await c.all("cases", { customer_id: id, closed_at: null });
    const consents = await c.all(
      "consents",
      { customer_id: id },
      { order: [["effective_at", "DESC"]] },
    );
    const latest = new Map();
    for (const row of consents) {
      const key = JSON.stringify([row.channel, row.purpose]);
      if (row.effective_at <= new Date() && !latest.has(key))
        latest.set(key, {
          purpose: row.purpose,
          channel: row.channel,
          granted: row.granted,
        });
    }
    return {
      id,
      activeHolds: holds.length,
      openCases: cases.length,
      consents: [...latest.values()],
      disposal:
        holds.length || cases.length ? "blocked" : "requires_policy_review",
    };
  }
  if (i === 113) {
    const rows = await c.all("records", { kind: "review" });
    const items = [];
    for (const x of rows.filter(
      (r) => r.actor_id === actor || r.payload.reviewer === c.role,
    )) {
      const decision = await one("records", {
        kind: "decision",
        parent_id: x.id,
      });
      items.push({
        id: x.id,
        target: x.parent_id,
        ...x.payload,
        state: decision?.payload.decision || "pending",
      });
    }
    return { items };
  }
  if (i === 114) {
    const x = await get("records");
    check(
      x.kind === "review" &&
        x.actor_id !== actor &&
        x.payload.reviewer === c.role,
      "Independent reviewer required",
      403,
    );
    check(
      !(await one("records", { kind: "decision", parent_id: id })),
      "Already decided",
    );
    const extra = b.decision === "approve" ? await apply(c, x) : {};
    await record("decision", id, b);
    await require("./communications").notify(
      c,
      x.actor_id,
      "Review " + id + " · " + b.decision,
    );
    return { id, state: b.decision, revision: 1, ...extra };
  }
  if (i === 41) {
    const x = await get("campaigns");
    const data = await consume(c, 39);
    check(!x.eligibility.published && data.revision === x.revision);
    await update("campaigns", id, {
      eligibility: { ...x.eligibility, published: true },
      revision: x.revision + 1,
    });
    return { id, state: "published", revision: x.revision + 1 };
  }
  if (i === 115) {
    await get("policies");
    check(b.margin >= 0 && b.deductionPerPoint >= 0);
    return request(c, 115, id, b);
  }
  if (i === 106) {
    const x = await get("policies"),
      data = await consume(c, 115);
    check(
      b.effectiveAt === data.effectiveAt &&
        Date.parse(b.effectiveAt) > Date.now(),
      "Future reviewed effective date required",
    );
    const revision =
      Math.max(
        ...(await c.all("policies", { kind: x.kind })).map((p) => p.revision),
      ) + 1;
    const row = await add("policies", {
      kind: x.kind,
      revision,
      effective_at: b.effectiveAt,
      rules: {
        ...x.rules,
        margin: data.margin,
        deductionPerPoint: data.deductionPerPoint,
      },
    });
    return { id: row.id, state: "scheduled", revision };
  }
  if (i === 110) return stage(c);
  if (i === 112) {
    const batch = await get("import_batches");
    check(batch.state === "staged");
    const { rows } = await consume(c, 110);
    for (const [vehicle_key, make, model, year, trim_code] of rows) {
      const row = await add("vehicles", {
        vehicle_key,
        make,
        model,
        model_year: +year,
        trim_code,
      });
      await add("source_revisions", {
        batch_id: id,
        source: batch.source,
        source_key: vehicle_key,
        revision: 1,
        payload_digest: batch.digest,
        target_type: "vehicle",
        target_id: row.id,
      });
    }
    await update("import_batches", id, { state: "applied" });
    return { id, state: "applied", count: rows.length, revision: 1 };
  }
  return request(c, i, id || null, b);
};
module.exports.request = request;
