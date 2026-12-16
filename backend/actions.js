const D = require("decimal.js");
const reference = require("./services/reference");
const view = (x) =>
  Object.fromEntries(
    Object.entries(x)
      .filter(
        ([k]) =>
          !["token_hash", "contact_ciphertext", "object_key"].includes(k),
      )
      .map(([k, v]) => [k.replace(/_([a-z])/g, (_, c) => c.toUpperCase()), v]),
  );
module.exports = async function run(c) {
  const {
    one,
    all,
    get,
    add,
    update,
    check,
    b,
    id,
    i,
    actor,
    u,
    role,
    branch,
    record,
    session,
    hash,
    uuid,
    k,
    params,
  } = c;

  const now = new Date(),
    today = now.toISOString().slice(0, 10),
    later = (h) => new Date(+now + h * 3600000);
  const save = async (n, data) => ({
    revision: 1,
    state: "saved",
    ...view(await add(n, data)),
  });
  const list = async (n, w = {}) => {
    const offset = Number(params.cursor || 0),
      limit = Number(params.limit || 50);
    check(
      Number.isSafeInteger(offset) &&
        offset >= 0 &&
        Number.isInteger(limit) &&
        limit > 0 &&
        limit <= 200,
      "Invalid pagination",
      400,
    );
    const term = String(params.q || params.search || "").toLowerCase();
    const rows = (
      await all(n, w, {
        order: [
          ["created_at", "DESC"],
          ["id", "ASC"],
        ],
      })
    )
      .map((x) => ({
        revision: 1,
        ...view(x),
        ...(n === "cases"
          ? { caseNumber: x.id.slice(0, 8), stage: x.state }
          : {}),
        ...(n === "vehicles" ? { trim: x.trim_code } : {}),
      }))
      .filter((x) => !term || JSON.stringify(x).toLowerCase().includes(term));
    return {
      items: rows.slice(offset, offset + limit),
      nextCursor: rows.length > offset + limit ? String(offset + limit) : null,
    };
  };
  const lists = {
    8: "tenants",
    13: "reconciliation_items",
    16: "branches",
    20: "users",
    30: "customers",
    34: "vehicles",
    38: "campaigns",
    42: "cases",
    59: "market_refs",
    63: "approval_tasks",
    68: "stock",
    96: "alerts",
    100: "report_exports",
    102: "audit_events",
    103: "retention_holds",
    105: "policies",

    109: "import_batches",
  };
  if (lists[i]) return list(lists[i], i === 102 ? { branch_ref: branch } : {});
  const detail = {
    9: "tenants",
    32: "customers",
    37: "vehicles",
    40: "campaigns",
    47: "cases",
    52: "inspections",
    57: "ai_reviews",
    61: "valuations",
    65: "approval_tasks",
    69: "reservations",
    77: "offers",

    91: "postings",
    111: "import_batches",
  };
  if (detail[i]) {
    const x = await get(detail[i]);
    check(i !== 9 || x.id === id, "Wrong tenant", 403);
    return {
      revision: 1,
      ...view(x),
      ...(i === 52
        ? {
            template: reference.template(
              (await get("policies", x.policy_id)).rules,
            ),
            findings: (await all("findings", { inspection_id: id })).map(view),
          }
        : {}),
      ...(i === 77 ? { pairDigest: hash(JSON.stringify(view(x))) } : {}),
    };
  }
  const cleared = async (x) =>
    check(
      (await get("files", x)).scan_state === "cleared",
      "Evidence must be cleared",
    );
  async function transition(row, state) {
    const revision = row.revision + 1;
    await add("case_events", {
      case_id: row.id,
      revision,
      actor_id: actor,
      from_state: row.state,
      to_state: state,
      reason: b.reason || state,
      operation_key: k,
    });
    return view(
      await update("cases", row.id, {
        revision,
        state,
        closed_at: ["cancelled", "declined"].includes(state) ? now : null,
      }),
    );
  }
  function fresh(date) {
    const days = process.env.FLUX_REFERENCE_MAX_AGE_DAYS;
    const age = (Date.parse(today) - Date.parse(date)) / 86400000;
    // D02 has no approved window in the source. Only same-date samples can proceed without it.
    const limit = days && /^\d+$/.test(days) ? Number(days) : 0;
    check(
      Number.isSafeInteger(limit) && age >= 0 && age <= limit,
      "Market reference outside the permitted dates. Obtain a current reference.",
      409,
    );
  }
  switch (i) {
    case 107: {
      const versions = await all(
        "message_templates",
        {},
        { order: [["revision", "DESC"]] },
      );
      const approved = new Set(
        (await all("records", { kind: "decision" }))
          .filter((d) => d.payload.decision === "approve")
          .map((d) => d.parent_id),
      );
      const dates = new Map(
        (await all("records", { kind: "review" }))
          .filter((r) => r.payload.type === 108 && approved.has(r.id))
          .map((r) => [r.parent_id, r.payload.data.effectiveAt]),
      );
      const active = new Map();
      for (const row of versions) {
        const effectiveAt = dates.get(row.id),
          key = JSON.stringify([row.locale, row.code]);
        if (effectiveAt && Date.parse(effectiveAt) <= +now && !active.has(key))
          active.set(key, { ...view(row), effectiveAt });
      }
      return { items: [...active.values()] };
    }
    case 0:
      return {
        userId: u.id,
        displayName: u.display_name,
        role,
        membershipId: actor,
        branchId: branch,
        expiresAt: session.expires_at,
      };
    case 1:
      await update("sessions", session.id, { revoked_at: now });
      return { id: session.id, state: "revoked" };
    case 3:
      return {
        items: [
          {
            membershipId: actor,
            branchId: branch,
            tenantId: c.tenant,
            brandId: (await one("brands", {})).id,
          },
        ],
      };
    case 4:
      check(
        b.membershipId === actor && b.brandId === (await one("brands", {})).id,
        "Workspace unavailable",
        403,
      );
      return { id: actor, state: "selected", revision: 1 };
    case 5: {
      const jobs = await all("outbox");
      return {
        status: jobs.some((j) => j.state === "failed") ? "degraded" : "ok",
        database: "connected",
        mode: "training",
        jobs: jobs.reduce(
          (a, j) => ({ ...a, [j.state]: (a[j.state] || 0) + 1 }),
          {},
        ),
      };
    }
    case 7: {
      const j = await one("outbox", { id });
      if (j) {
        check(role === "X" || j.payload.actor === actor, "Private job", 403);
        return {
          jobId: id,
          status: j.state,
          result: j.payload.result,
          attempts: j.attempts,
        };
      }
      const x = await get("records");
      check(
        x.kind === "job" && (role === "X" || x.actor_id === actor),
        "Job unavailable",
        403,
      );
      return { jobId: id, ...x.payload };
    }
    case 94:
      return {
        items: (await list("notifications", { recipient_id: actor })).items,
        previews: (
          await all("records", { actor_id: actor, kind: "mail-preview" })
        ).map((x) => x.payload),
      };
    case 6:
      return {
        items: (await all("outbox")).map((j) => ({
          id: j.id,
          status: j.state,
          step: j.event_type,
          attempts: j.attempts,
          revision: j.revision,
        })),
      };
    case 11: {
      const sub = await one("subscriptions", { state: "active" });
      return {
        ...view(sub),
        quotas: (await all("quota_buckets")).map(view),
        invoices: (await all("invoices")).map(view),
      };
    }
    case 12:
      return require("./services/plans").renew(c);
    case 14: {
      const item = await get("reconciliation_items");
      check(
        item.state === "open" &&
          ["investigate", "dismiss"].includes(b.disposition),
      );
      return view(
        await update("reconciliation_items", id, {
          reviewer_id: u.id,
          resolution: b.reason,
          state: b.disposition,
        }),
      );
    }
    case 86: {
      const j = await one("outbox", { id });
      if (j)
        return { id, state: j.state, step: j.event_type, revision: j.revision };
      const saga = await get("sagas");
      return {
        ...view(saga),
        steps: (await all("saga_steps", { saga_id: id })).map(view),
      };
    }
    case 87:
      return require("./services/jobs").retry(c);
    case 99:
      return require("./services/reports").request(c);
    case 101:
      return require("./services/reports").grant(c);
    case 10:
    case 19:
    case 21:
    case 25:
    case 27:
    case 41:
    case 106:
    case 110:
    case 112:
    case 113:
    case 114:
    case 116:
    case 117:
    case 115:
      return require("./services/governance")(c);
    case 17:
      return { revision: 1, state: "saved", ...view(await c.createBranch()) };
    case 18:
      check(id === branch, "Branch denied", 403);
      return list("branch_brands");
    case 22:
      return list("sessions", { user_id: id });
    case 23:
      for (const x of b.sessionIds) {
        check((await get("sessions", x)).user_id === id);
        await update("sessions", x, { revoked_at: now });
      }
      return { id, state: "revoked", revision: 1 };
    case 24:
      return {
        ...view(await get("roles")),
        permissions: (await all("role_permissions", { role_id: id })).map(
          (x) => x.action,
        ),
      };
    case 26:
      return list("brand_access", { membership_id: id });
    case 28:
    case 29:
    case 98: {
      const rows = (await all("cases")).filter((x) => x.state !== "draft"),
        counts = {};
      for (const x of rows) counts[x.state] = (counts[x.state] || 0) + 1;
      const converted = (counts.accepted || 0) + (counts.finalized || 0);
      return {
        total: rows.length,
        counts,
        converted,
        conversionRate: rows.length ? (100 * converted) / rows.length : 0,
      };
    }
    case 31: {
      // Serialize duplicate checks inside the current branch. Never merge by name alone.
      await get("branches", branch);
      const crypto = require("crypto"),
        normalize = (v) =>
          v.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
      const name = normalize(b.displayName),
        contact = normalize(b.contact || "");
      check(name.length, "Name required", 422);
      if (contact) {
        for (const row of await all("customers")) {
          if (normalize(row.display_name) !== name || !row.contact_ciphertext)
            continue;
          const encoded = Buffer.from(row.contact_ciphertext, "base64");
          const reader = crypto.createDecipheriv(
            "aes-256-gcm",
            Buffer.from(hash(c.secret + "contact"), "hex"),
            encoded.subarray(0, 12),
          );
          reader.setAuthTag(encoded.subarray(-16));
          const prior = Buffer.concat([
            reader.update(encoded.subarray(12, -16)),
            reader.final(),
          ]).toString();
          check(
            normalize(prior) !== contact,
            "Matching customer already registered. Review the customer directory.",
            409,
          );
        }
      }
      const customer = await save("customers", {
        display_name: b.displayName,
        external_ref: uuid(),
      });
      if (b.contact) {
        const crypto = require("crypto"),
          iv = crypto.randomBytes(12),
          cipher = crypto.createCipheriv(
            "aes-256-gcm",
            Buffer.from(hash(c.secret + "contact"), "hex"),
            iv,
          );
        const encrypted = Buffer.concat([
          iv,
          cipher.update(b.contact),
          cipher.final(),
          cipher.getAuthTag(),
        ]);
        await update("customers", customer.id, {
          contact_ciphertext: encrypted.toString("base64"),
        });
      }
      return customer;
    }
    case 33:
      return save("consents", {
        customer_id: id,
        purpose: b.purpose,
        channel: b.channel,
        granted: b.granted,
        evidence_ref: b.evidenceRef,
        effective_at: b.effectiveAt,
      });
    case 35: {
      await cleared(b.proofId);
      await get("vehicles", b.vehicleId);
      check(
        !(await one("ownerships", { vehicle_id: b.vehicleId, ended_on: null })),
        "Active ownership exists",
      );
      const x = await save("ownerships", {
        customer_id: b.customerId,
        vehicle_id: b.vehicleId,
        started_on: today,
      });
      await record("proof", x.id, { fileId: b.proofId });
      return x;
    }
    case 36:
      return save("vehicles", {
        vehicle_key: b.vehicleKey.trim().toUpperCase(),
        make: b.make,
        model: b.model,
        model_year: b.modelYear,
        trim_code: b.trim,
      });
    case 39: {
      const bb = await one("branch_brands", {
        brand_id: b.brandId,
        enabled: true,
      });
      check(bb && (await get("policies", b.policyId)).effective_at <= now);
      const x = await save("campaigns", {
        code: b.code,
        policy_id: b.policyId,
        starts_on: b.startsOn,
        ends_on: b.endsOn,
        revision: 1,
        eligibility: { ...b, published: false },
      });
      await add("campaign_brands", {
        campaign_id: x.id,
        branch_brand_id: bb.id,
      });
      const proposal = await require("./services/governance").request(
        c,
        39,
        x.id,
        { revision: 1, eligibility: x.eligibility },
      );
      return { ...x, reviewId: proposal.id };
    }
    case 43:
    case 46: {
      const vehicle =
        i === 43
          ? await get("vehicles", b.vehicleId)
          : await one(
              "vehicles",
              { vehicle_key: b.vehicleKey.trim().toUpperCase() },
              true,
            );
      check(
        vehicle &&
          (await one("ownerships", {
            customer_id: b.customerId,
            vehicle_id: vehicle.id,
            ended_on: null,
          })),
        "Active ownership required",
      );
      const camp = await get("campaigns", b.campaignId);
      check(
        camp.eligibility.published &&
          reference.eligible(camp, vehicle) &&
          camp.starts_on <= today &&
          camp.ends_on >= today,
        "Inactive campaign",
      );
      if (i === 46) {
        const open = await all("cases", {
          vehicle_id: vehicle.id,
          closed_at: null,
        });
        check(
          !open.some((row) => row.state !== "draft"),
          "Vehicle already has an open case",
        );
        const match = open.find((row) => row.campaign_id === camp.id);
        if (match) {
          const current = await get("cases", match.id);
          check(
            current.state === "draft" &&
              current.owner_id === actor &&
              current.customer_id === b.customerId,
            "Draft unavailable",
            409,
          );
          const draft = await one(
            "drafts",
            { case_id: current.id, owner_id: actor },
            true,
          );
          check(draft && draft.expires_at > now, "Draft expired", 409);
          await update("cases", current.id, {
            mileage_km: b.mileageKm,
            history: { service: b.serviceHistory, accident: b.accidentHistory },
          });
          return transition(current, "submitted");
        }
      }
      const x = await save("cases", {
        vehicle_id: vehicle.id,
        customer_id: b.customerId,
        campaign_id: camp.id,
        owner_id: actor,
        mileage_km: b.mileageKm || 0,
        history: { service: b.serviceHistory, accident: b.accidentHistory },
        state: i === 43 ? "draft" : "submitted",
        revision: 1,
      });
      await add("case_events", {
        case_id: x.id,
        revision: 1,
        actor_id: actor,
        to_state: x.state,
        reason: "Intake",
        operation_key: k,
      });
      if (i === 43)
        return save("drafts", {
          case_id: x.id,
          owner_id: actor,
          revision: 1,
          payload: b,
          expires_at: later(48),
        });
      return x;
    }
    case 44:
    case 45: {
      const initial = await one("drafts", { id });
      check(initial && initial.owner_id === actor, "Draft unavailable", 404);
      const parent = await get("cases", initial.case_id);
      check(parent.state === "draft", "Draft already closed", 409);
      const x = await get("drafts");
      check(x.owner_id === actor && x.expires_at > now);
      return view(
        i === 45
          ? x
          : await update("drafts", id, {
              revision: x.revision + 1,
              payload: { ...x.payload, ...b },
            }),
      );
    }
    case 48: {
      const x = await get("cases");
      check(
        [
          "submitted",
          "draft",
          "inspection",
          "review",
          "valued",
          "approved",
          "sent",
        ].includes(x.state),
      );
      check(b.reason.trim(), "Cancellation reason required", 422);
      for (const offer of await all(
        "offers",
        { case_id: id },
        { lock: true },
      )) {
        check(
          offer.state !== "accepted",
          "Accepted exchanges require review",
          409,
        );
        if (["approved", "issued"].includes(offer.state))
          await update("offers", offer.id, { state: "cancelled" });
      }
      for (const hold of await all(
        "reservations",
        { case_id: id, released_at: null },
        { lock: true },
      ))
        await update("reservations", hold.id, { released_at: now });
      return transition(x, "cancelled");
    }
    case 49:
      return list("inspections", { case_id: id });
    case 51: {
      const x = await get("cases", b.caseId);
      const template = reference.template(
        (
          await get(
            "policies",
            (await get("campaigns", x.campaign_id)).policy_id,
          )
        ).rules,
      );
      const checklist = template.items.map((t) => t.code);
      check(
        x.state === "submitted" && b.checklistVersion === template.version,
        "Select the configured checklist version " + template.version,
      );
      const row = await save("inspections", {
        case_id: x.id,
        inspector_id: actor,
        policy_id: (await get("campaigns", x.campaign_id)).policy_id,
        revision: 1,
      });
      return {
        ...row,
        checklist,
        template,
        caseRevision: (await transition(x, "inspection")).revision,
      };
    }
    case 50:
    case 53: {
      const x = await get("cases"),
        ins = await get("inspections", b.inspectionId);
      check(
        x.state === "inspection" &&
          ins.case_id === id &&
          !ins.signed_at &&
          ins.inspector_id === actor,
        "Inspection locked or wrong inspector",
      );
      const template = reference.template(
        (await get("policies", ins.policy_id)).rules,
      );
      const checklist = template.items.map((t) => t.code);
      check(b.evidenceIds.length, "Evidence required");
      for (const f of b.evidenceIds) await cleared(f);
      if (i === 50) {
        check(
          checklist.includes(b.itemCode) && b.score <= 100,
          "Invalid item or score",
        );
        const row = await save("findings", {
          inspection_id: ins.id,
          finding_key: b.itemCode,
          item_code: b.itemCode,
          score: b.score,
          weight: template.items.find((t) => t.code === b.itemCode).weight ?? 1,
          disposition: "manual",
        });
        for (const f of b.evidenceIds)
          await add("finding_files", { finding_id: row.id, file_id: f });
        return row;
      }
      const rows = await all("findings", { inspection_id: ins.id });
      for (const f of rows) {
        const [review] = await all(
          "inspection_reviews",
          { finding_id: f.id },
          { order: [["reviewed_at", "DESC"]], limit: 1 },
        );
        check(review?.kind !== "return", "Supervisor review unresolved");
      }
      check(
        b.checklistVersion === template.version &&
          !b.waiverIds?.length &&
          rows.length === checklist.length &&
          checklist.every((code) => rows.some((r) => r.item_code === code)),
        "Complete all configured items",
      );
      const files = new Set();
      for (const r of rows)
        for (const f of await all("finding_files", { finding_id: r.id }))
          files.add(f.file_id);
      check(
        files.size >= 6 &&
          files.size === new Set(b.evidenceIds).size &&
          b.evidenceIds.every((f) => files.has(f)),
        "Match all evidence",
      );
      const score = D.sum(...rows.map((r) => new D(r.score).times(r.weight)))
        .div(D.sum(...rows.map((r) => r.weight)))
        .toFixed(2);
      await update("inspections", ins.id, {
        score,
        signed_at: now,
        revision: ins.revision + 1,
      });
      return { ...(await transition(x, "review")), score };
    }
    case 54: {
      const x = await get("inspections");
      check(
        x.inspector_id !== actor &&
          !x.signed_at &&
          ["confirm", "return"].includes(b.resolution),
        "Independent review required",
      );
      const rows = await all("findings", { inspection_id: id });
      check(rows.length, "No findings");
      for (const f of rows)
        await add("inspection_reviews", {
          finding_id: f.id,
          reviewer_id: actor,
          kind: b.resolution,
          reason: b.reason,
          prior_snapshot: f,
          reviewed_at: now,
        });
      await update("inspections", id, { revision: x.revision + 1 });
      return { id, state: b.resolution, revision: x.revision + 1 };
    }
    case 55:
      return list("ai_reviews", { inspection_id: id });
    case 58:
      return save("analysis_decisions", {
        review_id: id,
        inspector_id: actor,
        decision: b.decision,
        reason: b.reason,
      });
    case 60: {
      fresh(b.asOf);
      check(b.rightsRef.trim(), "Reference rights required", 422);
      const v = await get("vehicles", b.vehicleId);
      check(v.trim_code === b.trim && b.asOf <= today && +b.amount > 0);
      const row = await save("market_refs", {
        vehicle_id: v.id,
        trim_code: b.trim,
        amount: b.amount,
        source: b.source,
        as_of: b.asOf,
        permitted: true,
      });
      await record("rights", row.id, { rightsRef: b.rightsRef });
      return row;
    }
    case 62: {
      const x = await get("cases"),
        ins = await get("inspections", b.inspectionId),
        ref = await get("market_refs", b.referenceId),
        p = await get("policies", b.policyId);
      check(
        x.state === "review" &&
          ins.signed_at &&
          ins.case_id === id &&
          ins.policy_id === p.id &&
          ref.vehicle_id === x.vehicle_id &&
          ref.permitted,
        "Signed inspection and matching reference required",
      );
      fresh(ref.as_of);
      const findings = (
        await all(
          "findings",
          { inspection_id: ins.id },
          { order: [["item_code", "ASC"]] },
        )
      ).map((r) => ({ code: r.item_code, score: r.score }));
      const inputs = {
          findings,
          mileageKm: x.mileage_km,
          history: x.history,
          score: ins.score,
          amount: ref.amount,
          rules: p.rules,
        },
        digest = hash(JSON.stringify(inputs));
      const breakdown = reference.calculate(inputs),
        value = breakdown.value;
      const row = await save("valuations", {
        inspection_id: ins.id,
        market_ref_id: ref.id,
        evaluator_id: actor,
        revision:
          (await all("valuations", { inspection_id: ins.id })).length + 1,
        formula_version: "training-1",
        input_digest: digest,
        suggested: value,
        proposed: value,
      });
      await add("calculation_traces", {
        valuation_id: row.id,
        policy_id: p.id,
        formula_version: row.formulaVersion,
        input_digest: digest,
        inputs,
        results: breakdown,
      });
      await transition(x, "valued");
      return { ...row, breakdown };
    }
    case 64:
    case 66:
    case 67: {
      const task =
        i === 66
          ? await get("approval_tasks")
          : await one("approval_tasks", { valuation_id: id }, true);
      const v = await get("valuations", i === 66 ? task.valuation_id : id),
        ins = await get("inspections", v.inspection_id),
        x = await get("cases", ins.case_id);
      fresh((await get("market_refs", v.market_ref_id)).as_of);
      const auth = (
        await all("authority_limits", {
          membership_id: actor,
          policy_id: ins.policy_id,
        })
      ).find((row) => row.starts_at <= now && row.ends_at > now);
      check(
        auth &&
          auth.starts_at <= now &&
          auth.ends_at > now &&
          actor !== v.evaluator_id,
        "Authority required",
        403,
      );
      if (i === 64) {
        check(x.state === "valued" && b.caseId === x.id && !task);
        await transition(x, "pending");
        return save("approval_tasks", {
          valuation_id: id,
          authority_id: auth.id,
          due_at: later(24),
          state: "pending",
        });
      }
      check(
        task &&
          task.state === "pending" &&
          task.due_at > now &&
          task.authority_id === auth.id &&
          x.state === "pending",
      );
      const state = {
        approve: "approved",
        reject: "rejected",
        return: "returned",
      }[b.decision];
      if (state === "approved")
        check(
          b.approvedCredit &&
            new D(b.approvedCredit).gte(0) &&
            new D(b.approvedCredit).lte(auth.max_credit) &&
            new D((await get("market_refs", v.market_ref_id)).amount)
              .minus(b.approvedCredit)
              .gte(auth.min_margin),
          "Credit outside authority",
        );
      const row = await save("approvals", {
        valuation_id: v.id,
        reviewer_id: actor,
        decision: b.decision,
        approved_credit: b.approvedCredit,
        reason: b.reason,
        decided_at: now,
      });
      await update("approval_tasks", task.id, { decision_id: row.id, state });
      await transition(
        x,
        state === "approved"
          ? state
          : state === "returned"
            ? "review"
            : "declined",
      );
      return { ...row, state };
    }
    default:
      return require("./offers")({
        ...c,
        save,
        list,
        view,
        now,
        later,
        today,
        transition,
        cleared,
      });
  }
};
