import assert from "node:assert/strict";
import { once } from "node:events";
import { app } from "../backend/server.js";
process.env.CARUP_ENV = "development";
const server = app({db:{query: async () => []}}, "test", {}).listen(0, "127.0.0.1");
await once(server, "listening");
const root = "http://127.0.0.1:" + server.address().port;
try {
  assert.equal((await fetch(root + "/healthz")).status, 200);
  for (const [origin, status] of [
    ["https://devcarup.fluxtechnologies.qa",401],
    ["https://carup.fluxtechnologies.qa",403],
    ["http://localhost:3000",403],
  ]) {
    const result = await fetch(root + "/api/v1/dev/login", {method:"POST", headers:{origin}});
    assert.equal(result.status, status);
  }
  process.env.NODE_ENV = "production";
  assert.throws(() => app({}, "test", {}), /Training API only/);
  console.log("PASS readiness, origin isolation and production training guard");
} finally {server.close();}
