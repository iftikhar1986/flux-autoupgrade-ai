const assert = require("node:assert/strict"),
  { connect } = require("./database"),
  { app } = require("./server"),
  { seed, roles } = require("./seed"),
  ops = require("./contracts");
module.exports = async function withApi(run) {
  const store = await connect(true),
    secret = "test",
    server = app(
      store,
      secret,
      Object.fromEntries(roles.map((code) => [code, code + secret])),
    ).listen(0, "127.0.0.1");
  try {
    await seed(store);
    const url = "http://127.0.0.1:" + server.address().port + "/api/v1",
      users = {};
    for (const role of roles)
      users[role] = await (
        await fetch(url + "/dev/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role, secret: role + secret }),
        })
      ).json();
    async function call(
      i,
      body,
      id,
      rev = 1,
      status,
      role = ops[i].roles[0],
      key = crypto.randomUUID(),
    ) {
      const op = ops[i],
        u = users[role];
      const response = await fetch(url + op.path.replace("{id}", id), {
        method: op.method,
        headers: {
          Authorization: "Bearer " + u.token,
          "X-CSRF-Token": u.csrf,
          "Idempotency-Key": key,
          "If-Match": String(rev),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      assert.equal(
        response.status,
        status || Number(op.status),
        op.path + JSON.stringify(result).slice(0, 150),
      );
      return result;
    }
    return await run({ store, url, users, call, ops });
  } finally {
    server.close();
    await store.close();
  }
};
