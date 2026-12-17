const assert = require("node:assert/strict");
const { connect } = require("./database"),
  { app } = require("./server"),
  { seed, roles } = require("./seed"),
  ops = require("./contracts"),
  { bind } = require("./security");
const uuid = () => crypto.randomUUID();
async function main() {
  const db = await connect(true);
  const keys = Object.fromEntries(roles.map((code) => [code, uuid()]));
  const server = app(db, uuid(), keys).listen(0, "127.0.0.1");
  try {
    await seed(db);
    await db.tx(async (d) => {
      const [role] = await d.query(
        "SELECT rolsuper,rolbypassrls FROM pg_roles WHERE rolname=current_user",
      );
      assert(!role.rolsuper && !role.rolbypassrls);
      assert((await d.query("SELECT id FROM flux.stock")).length > 0);
      await d.query("SELECT set_config('flux.branch',$1,true)", [uuid()]);
      assert.equal((await d.query("SELECT id FROM flux.stock")).length, 0);
      await d.query(
        "SELECT set_config('flux.branch',$1,true),set_config('flux.tenant',$2,true)",
        [d.branch, uuid()],
      );
      assert.equal((await d.query("SELECT id FROM flux.stock")).length, 0);
      assert.equal(
        (await d.query("SELECT * FROM flux_api.bindings")).length,
        0,
      );
    });
    console.log("PASS database role, tenant and branch row isolation");

    const root = "http://127.0.0.1:" + server.address().port + "/api/v1";
    const hit = async (
      path,
      status,
      method = "GET",
      user,
      body,
      extra = {},
    ) => {
      const r = await fetch(root + path, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(user
            ? {
                Authorization: "Bearer " + user.token,
                "X-CSRF-Token": user.csrf,
                "Idempotency-Key": uuid(),
              }
            : {}),
          ...extra,
        },
        body: JSON.stringify(body),
      });
      const txt = await r.text();
      assert.equal(
        r.status,
        status,
        method + " " + path + ": " + r.status + " " + txt.slice(0, 120),
      );
      return txt ? JSON.parse(txt) : {};
    };
    for (const op of ops)
      await hit(op.path.replace("{id}", uuid()), 401, op.method);
    console.log(
      "PASS anonymous requests rejected for all",
      ops.length,
      "routes",
    );
    const login = (role) =>
      hit("/dev/login", 200, "POST", null, { role, secret: keys[role] });
    await hit("/dev/login", 401, "POST", null, { role: "A", secret: keys.S });
    const s = await login("S"),
      i = await login("I"),
      m = await login("M"),
      a = await login("A");
    await hit("/customers", 403, "GET", i);
    await hit("/customers", 403, "GET", s, undefined, {
      "X-Tenant-Id": uuid(),
    });
    await hit("/customers?branchId=" + uuid(), 403, "GET", s);
    await hit(
      "/customers",
      403,
      "POST",
      s,
      { displayName: "T" },
      { "X-CSRF-Token": "wrong" },
    );
    await hit("/customers", 422, "POST", s, {
      displayName: "T",
      tenant_id: uuid(),
    });
    await hit(
      "/customers",
      403,
      "POST",
      s,
      { displayName: "T" },
      { Origin: "https://invalid.example" },
    );
    const customer = await hit("/customers", 201, "POST", s, {
      displayName: "visible",
    });
    assert.equal(
      (await hit("/customers/" + customer.id, 200, "GET", m)).id,
      customer.id,
    );
    const hidden = await db.tx(async (d) => {
      const brand = await d.add("brands", {
        code: "SECOND",
        display_name: "Other",
        enabled: true,
      });
      const bb = await d.add("branch_brands", {
        brand_id: brand.id,
        enabled: true,
      });
      const x = await d.add("customers", {
        display_name: "hidden",
        external_ref: uuid(),
      });
      await bind(d, bb.id, "customers", x.id);
      return x;
    });
    await hit("/customers/" + hidden.id, 404, "GET", s);
    assert(
      !(await hit("/customers", 200, "GET", s)).items.some(
        (x) => x.id === hidden.id,
      ),
    );
    await hit("/ownerships", 404, "POST", s, {
      customerId: hidden.id,
      vehicleId: uuid(),
      proofId: s.sampleFiles[0],
    });
    await hit("/tenants/" + uuid(), 404, "GET", a);
    const notes = await hit("/notifications", 200, "GET", s);
    await hit(
      "/notifications/" + notes.items[0].id + "/read",
      404,
      "POST",
      i,
      { read: true },
      { "If-Match": "1" },
    );
    const sessionList = await hit(
      "/users/" +
        (await hit("/sessions/current", 200, "GET", s)).userId +
        "/sessions",
      200,
      "GET",
      a,
    );
    assert(!JSON.stringify(sessionList).includes("tokenHash"));
    const patch = async (n, w, data) =>
      db.tx(async (d) => {
        const x = await d.one(n, w);
        assert(x);
        await d.update(n, x.id, data);
        return x;
      });
    const expired = new Date(Date.now() - 60000),
      future = new Date(Date.now() + 60000);
    await patch(
      "scope_grants",
      { membership_id: s.membershipId, action: ops[30].operationId },
      { expires_at: expired },
    );
    await hit("/customers", 403, "GET", s);
    await hit("/vehicles", 200, "GET", s);
    await patch(
      "brand_access",
      { membership_id: s.membershipId },
      { valid_from: future },
    );
    await hit("/vehicles", 403, "GET", s);
    const role = await db.tx((d) => d.one("roles", { code: "M" }));
    await patch(
      "role_permissions",
      { role_id: role.id, action: ops[30].operationId },
      { action: "removed" },
    );
    await hit("/customers", 403, "GET", m);
    await patch(
      "role_grants",
      { membership_id: m.membershipId },
      { starts_at: future },
    );
    await hit("/vehicles", 403, "GET", m);
    await patch("memberships", { id: i.membershipId }, { enabled: false });
    await hit("/vehicles", 403, "GET", i);
    const v = await login("V");
    await hit("/sessions/current", Number(ops[1].status), "DELETE", v);
    await hit("/sessions/current", 401, "GET", v);
    const f = await login("F");
    await patch("users", { subject: "F" }, { auth_version: 2 });
    await hit("/sessions/current", 403, "GET", f);
    await patch("subscriptions", { state: "active" }, { starts_at: future });
    await hit("/users", 403, "GET", a);
    console.log(
      "PASS role credentials, permissions, scope expiry, hidden resources, origin, CSRF, owner checks, session revocation and subscription",
    );
  } finally {
    server.close();
    await db.close();
  }
}
main().catch((e) => {
  console.error(e.message, e.stack?.slice(0, 400));
  process.exitCode = 1;
});
