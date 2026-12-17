const digest = require("./digest");
const { bind, allowed } = require("./security");
const contracts = require("./contracts.json");
const roles = "SIMHFVOAUDLBX".split("");
const seed = (store) =>
  store.tx(async (d) => {
    const { one, tenant, branch } = d;
    let scope;
    async function add(n, data) {
      const row = await d.add(n, data);
      if (
        scope &&
        ![
          "roles",
          "role_permissions",
          "scope_grants",
          "role_grants",
          "brand_access",
          "plans",
          "subscriptions",
        ].includes(n)
      )
        await bind(d, scope, n, row.id);
      return row;
    }
    if (await one("tenants", {})) return;
    await add("tenants", {
      slug: "qa-demo",
      name: "Q Auto • Training",
      enabled: true,
    });
    await add("branches", {
      id: branch,
      name: "Doha showroom",
      code: "DOH",
      timezone: "Asia/Qatar",
    });
    const brand = await add("brands", {
      code: "SK",
      display_name: "Škoda",
      enabled: true,
    });
    const bb = await add("branch_brands", {
      brand_id: brand.id,
      enabled: true,
    });
    scope = bb.id;
    for (let i = 0; i < 7; i++)
      await add("files", {
        object_key: "fixture/" + i,
        storage_version: "fixture",
        checksum: digest("Sample " + i),
        scan_state: "cleared",
        hold: false,
      });
    const people = {};
    for (const code of roles) {
      const user = await add("users", {
        issuer: "local",
        subject: code,
        display_name: "Training " + code,
        enabled: true,
        auth_version: 1,
      });
      const r = await add("roles", { code, description: "Training " + code });
      const m = await add("memberships", { user_id: user.id, enabled: true });
      people[code] = m;
      await add("role_grants", {
        membership_id: m.id,
        role_id: r.id,
        grantor_id: user.id,
        starts_at: new Date(),
      });
      for (const op of contracts.filter((x) => allowed(x, code))) {
        await add("scope_grants", {
          membership_id: m.id,
          resource_type: "branch_brand",
          resource_id: bb.id,
          action: op.operationId,
        });
        await add("role_permissions", {
          role_id: r.id,
          action: op.operationId,
        });
      }
    }
    const policy = await add("policies", {
      kind: "trade",
      revision: 1,
      effective_at: new Date(),
      rules: {
        deductionPerPoint: 100,
        margin: 1000,
        inspection:
          process.env.FLUX_INSPECTION_TEMPLATE === "srs"
            ? require("./services/inspection-srs.json")
            : require("./services/inspection-training.json"),
      },
    });
    for (const m of Object.values(people))
      await add("brand_access", {
        membership_id: m.id,
        branch_brand_id: bb.id,
        granted_by: (m === people.A ? people.M : people.A).id,
        valid_from: new Date(),
      });
    await add("authority_limits", {
      membership_id: people.M.id,
      policy_id: policy.id,
      max_credit: 150000,
      min_margin: 0,
      starts_at: new Date(),
      ends_at: "2099-01-01",
      grantor_id: people.A.id,
    });
    const campaign = await add("campaigns", {
      code: "STANDARD",
      revision: 1,
      starts_on: "2025-01-01",
      ends_on: "2099-01-01",
      eligibility: { published: true },
      policy_id: policy.id,
    });
    await add("campaign_brands", {
      campaign_id: campaign.id,
      branch_brand_id: bb.id,
    });
    const v = await add("vehicles", {
      vehicle_key: "STOCK-01",
      make: "Škoda",
      model: "Octavia",
      model_year: 2026,
      trim_code: "Style",
    });
    await add("stock", {
      vehicle_id: v.id,
      stock_code: "SK-01",
      price: 110500,
      verified_at: new Date(),
      available: true,
    });
    const plan = await add("plans", {
      code: "TRAINING",
      revision: 1,
      monthly_fee: 0,
      currency: "QAR",
      features: { trade: true },
    });
    const sub = await add("subscriptions", {
      plan_id: plan.id,
      starts_at: new Date(),
      ends_at: "2099-01-01",
      state: "active",
      revision: 1,
    });
    const right = await add("entitlements", {
      subscription_id: sub.id,
      feature: "trade",
      valid_from: sub.starts_at,
      valid_until: sub.ends_at,
      allowance: 1000,
    });
    await add("quota_buckets", {
      entitlement_id: right.id,
      period_start: sub.starts_at.toISOString().slice(0, 10),
      period_end: "2099-01-01",
      capacity: 1000,
      reserved: 0,
      consumed: 0,
    });
    await add("billing_accounts", { account_ref: "training", currency: "QAR" });
    await add("alerts", {
      incident_key: "demo",
      severity: "info",
      state: "open",
    });
    await add("notifications", {
      recipient_id: people.S.id,
      event_key: "Welcome to FLUX",
      channel: "app",
      template_version: "1",
      state: "unread",
    });
  });
module.exports = { seed, roles };
