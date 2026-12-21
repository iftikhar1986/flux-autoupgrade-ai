const express = require("express"),
  crypto = require("crypto"),
  fs = require("fs"),
  Ajv = require("ajv"),
  contracts = require("./contracts"),
  { connect } = require("./database"),
  { seed, roles } = require("./seed");
const ajv = new Ajv({ strict: false });
require("ajv-formats")(ajv);
ajv.addFormat("binary", true);
const hash = require("./digest"),
  uuid = crypto.randomUUID;
function check(ok, message = "Invalid transition", status = 409) {
  if (!ok) throw Object.assign(Error(message), { status });
}
const validators = contracts.map(({ fields = {}, minProperties }) =>
  ajv.compile({
    type: "object",
    properties: Object.fromEntries(
      Object.entries(fields).map(([k, { required, ...v }]) => [k, v]),
    ),
    ...(minProperties ? { minProperties } : {}),
    required: Object.keys(fields).filter((k) => fields[k].required),
    additionalProperties: false,
  }),
);
const unsupported = [2, 15, 56, 82];
const { authorize, login, requireAccess } = require("./security");
function app(store, key, credentials) {
  if (
    hash(JSON.stringify(contracts)) !==
    "793b3c76d384c813417716dfbc3fd69e62282dbf27220195a59c24d1fe6e296f"
  )
    throw Error("Contract change requires a route and permissions review");

  if (process.env.NODE_ENV === "production" || !credentials)
    throw Error("Training API only");
  const a = express(),
    api = express.Router();
  const deployed = process.env.CARUP_ENV === "development";
  if (deployed) a.set("trust proxy", "loopback");
  a.get("/healthz", async (_req, res) => {
    try {
      await store.db.query("SELECT 1 FROM flux.tenants LIMIT 1");
      res.sendStatus(200);
    } catch {
      res.sendStatus(503);
    }
  });
  a.use(
    require("helmet")(),
    require("express-rate-limit").rateLimit({ windowMs: 60000, limit: 500 }),
    express.json({ limit: "200kb" }),
    (q, r, n) => {
      r.set("Cache-Control", "no-store");
      n();
    },
  );
  a.use("/api/v1", api);
  api.use((q, r, next) => {
    const start = performance.now();
    r.on("finish", () => {
      if (process.env.FLUX_METRICS === "1")
        console.log(
          JSON.stringify({
            requestId: r.get("X-Request-ID"),
            route: q.route?.path,
            status: r.statusCode,
            ms: Math.round(performance.now() - start),
          }),
        );
    });
    const requestId = uuid();
    r.set("X-Request-ID", requestId);
    r.on("finish", () => {
      if (r.statusCode >= 400)
        console.warn(
          JSON.stringify({
            requestId,
            time: new Date().toISOString(),
            route: q.route?.path || "unknown",
            status: r.statusCode,
          }),
        );
    });
    if (
      q.get("sec-fetch-site") === "cross-site" ||
      (q.get("origin") &&
        (deployed
          ? q.get("origin") !== "https://devcarup.fluxtechnologies.qa"
          : q.get("origin") !== "https://carup.fluxtechnologies.qa" &&
            !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(q.get("origin"))))
    )
      return r.status(403).json({ error: "Origin denied" });
    next();
  });
  api.post(
    "/admin/login",
    require("express-rate-limit").rateLimit({ windowMs: 60000, limit: 10 }),
    async (q, r) => {
      const { email, password } = q.body || {};
      const adminPassword = process.env.FLUX_ADMIN_PASSWORD || "admin1234";
      check(
        typeof email === "string" &&
          email.trim().toLowerCase() === "admin@admin.com" &&
          typeof password === "string" &&
          crypto.timingSafeEqual(
            Buffer.from(hash(password)),
            Buffer.from(hash(adminPassword)),
          ),
        "Invalid credentials",
        401,
      );
      const token = crypto.randomBytes(32).toString("hex");
      const session = await store.tx((d) => login(d, "X", token));
      r.set("Cache-Control", "no-store");
      if (q.get("X-Flux-Session") === "cookie" || q.get("sec-fetch-site")) {
        r.cookie(cookieName, token, { ...cookieOptions, maxAge: 3600000 });
        delete session.token;
      }
      r.json(session);
    },
  );
  api.post(
    "/dev/login",
    require("express-rate-limit").rateLimit({ windowMs: 60000, limit: 30 }),
    async (q, r) => {
      const { role, secret } = q.body || {};
      check(
        roles.includes(role) &&
          typeof secret === "string" &&
          typeof credentials[role] === "string" &&
          crypto.timingSafeEqual(
            Buffer.from(hash(secret)),
            Buffer.from(hash(credentials[role])),
          ),
        "Invalid training credentials",
        401,
      );
      const token = crypto.randomBytes(32).toString("hex");
      const session = await store.tx((d) => login(d, role, token));
      r.set("Cache-Control", "no-store");
      if (q.get("X-Flux-Session") === "cookie" || q.get("sec-fetch-site")) {
        r.cookie(cookieName, token, { ...cookieOptions, maxAge: 3600000 });
        delete session.token;
      }
      r.json(session);
    },
  );
  const cookieName = "__Host-flux",
    cookieOptions = {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
    };
  function sessionToken(q) {
    const cookie = q.headers.cookie?.match(
      /(?:^|; *)__Host-flux=([a-f0-9]{64})(?:;|$)/,
    )?.[1];
    if (cookie) {
      requireAccess(q.get("X-CSRF-Token") === hash("csrf" + cookie), 401);
      return cookie;
    }
    return q.get("authorization")?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  }
  async function beforeUpload(q, r, next) {
    const token = sessionToken(q);
    requireAccess(token, 401);
    requireAccess(q.get("X-CSRF-Token") === hash("csrf" + token));
    await store.tx((d) => authorize(d, token, 89, q, {}));
    next();
  }
  const upload = require("multer")({
    limits: { files: 1, fileSize: 5000000, fields: 1 },
  }).single("file");
  contracts.forEach((op, i) => {
    const write = op.method !== "GET";
    api[op.method.toLowerCase()](
      op.path.replace("{id}", ":id"),
      ...(i === 89 ? [beforeUpload, upload] : []),
      async (q, r) => {
        const token = sessionToken(q);
        r.set("Cache-Control", "no-store");
        check(token, "Login required", 401);
        const body = {
            ...q.body,
            ...(q.file ? { file: hash(q.file.buffer) } : {}),
          },
          id = q.params.id,
          k = q.get("Idempotency-Key");
        if (id)
          check(
            /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id),
            "Invalid ID",
            400,
          );
        if (write) {
          check(
            q.get("X-CSRF-Token") === hash("csrf" + token),
            "CSRF token required",
            403,
          );
          check(k && k.length <= 128, "Idempotency-Key required", 400);
          check(validators[i](body), ajv.errorsText(validators[i].errors), 422);
          if (i === 89) check(q.file, "Multipart file required", 422);
        }
        const out = await store.tx(async (raw) => {
          const { d, session, u, m, role } = await authorize(
            raw,
            token,
            i,
            q,
            body,
          );
          check(
            !unsupported.includes(i),
            "Disabled pending reviewed workflow",
            501,
          );
          const { one, all, update, add, branch, tenant } = d;
          const actor = m.id,
            record = (kind, parent_id, payload) =>
              add("records", { actor_id: actor, kind, parent_id, payload });
          let receipt;
          if (write) {
            const digest = hash(JSON.stringify([id, body])),
              w = {
                actor_id: actor,
                operation: op.operationId,
                request_key: k,
              };
            receipt = await one("request_keys", w, true);
            if (receipt) {
              check(
                receipt.expires_at > new Date() && receipt.state === "complete",
                "Replay unavailable",
              );
              check(
                receipt.input_digest === digest,
                "Key reused with different input",
              );
              return (await one("records", { id: receipt.result_ref })).payload;
            }
            receipt = await add("request_keys", {
              ...w,
              input_digest: digest,
              state: "pending",
              expires_at: new Date(Date.now() + 86400000),
            });
          }
          const get = async (n, x = id) => {
            const row = await one(n, { id: x }, write && n !== "records");
            check(row, "Record unavailable", 404);
            return row;
          };
          if (op.parameters.includes("If-Match")) {
            const n =
              {
                10: "tenants",
                14: "reconciliation_items",
                19: "branches",
                23: "users",
                25: "roles",
                27: "memberships",
                33: "customers",
                41: "campaigns",
                44: "drafts",
                54: "inspections",
                58: "ai_reviews",
                64: "valuations",
                66: "approval_tasks",
                67: "valuations",
                70: "stock",
                76: "offers",
                80: "offers",
                84: "deliveries",
                92: "offers",
                93: "offers",
                87: "outbox",
                101: "report_exports",
                106: "policies",
                112: "import_batches",
                95: "notifications",
                97: "alerts",
              }[i] || "cases";
            const row = await get(
              n,
              id || (i === 70 ? body.stockId : body.caseId),
            );
            check(
              q.get("If-Match")?.replaceAll('"', "") ===
                String(row.revision ?? 1),
              "Refresh record revision",
              412,
            );
          }
          const ctx = {
            ...d,
            // Only a fresh, server-generated branch ID can be provisioned.
            // Do not create a user grant or change the authenticated workspace.
            createBranch:
              i !== 17
                ? undefined
                : async () => {
                    check(
                      role.code === "A",
                      "Branch administrator required",
                      403,
                    );
                    const branchId = uuid();
                    await raw.query(
                      "SELECT set_config('flux.branch',$1,true)",
                      [branchId],
                    );
                    const row = await raw.add("branches", {
                      id: branchId,
                      code: uuid(),
                      name: body.name,
                      timezone: body.timeZone,
                    });
                    await raw.query(
                      "SELECT set_config('flux.branch',$1,true)",
                      [raw.branch],
                    );
                    return row;
                  },
            secret: key,
            role: role.code,
            session,
            u,
            actor,
            id,
            b: body,
            i,
            record,
            check,
            get,
            hash,
            uuid,
            k,
            file: q.file,
            params: q.query,
          };
          const plans = require("./services/plans");
          const hold = i === 46 ? await plans.reserve(d, receipt.id) : null;
          let result = await require("./actions")(ctx);
          if (hold) await plans.settle(d, hold, "committed");
          if ([43, 46, 48, 51, 53, 62, 64, 66, 67, 80, 92].includes(i))
            await require("./services/communications").workflow(ctx);
          if (!write)
            await add("audit_events", {
              actor_ref: actor,
              branch_ref: branch,
              action: op.operationId,
              resource_type: op.screen,
              resource_id: id || actor,
              correlation_id: r.get("X-Request-ID"),
              reason: "Training read",
              change_set: { method: "GET" },
            });
          if (write) {
            if (+op.status === 202 && !result.jobId) {
              const job = await record("job", result.id, {
                status: result.state === "requested" ? "pending" : "complete",
                result,
              });
              result = { ...result, jobId: job.id, status: job.payload.status };
            }
            await add("audit_events", {
              actor_ref: actor,
              branch_ref: branch,
              action: op.operationId,
              resource_type: op.screen,
              resource_id: result.id || id || actor,
              correlation_id: r.get("X-Request-ID"),
              reason: "Training request",
              change_set: { state: result.state || "saved" },
            });
            const saved = await record("receipt", receipt.id, result);
            await update("request_keys", receipt.id, {
              state: "complete",
              result_ref: saved.id,
            });
          }
          return result;
        });
        if (i === 1) r.clearCookie(cookieName, cookieOptions);
        if (i === 90)
          return r
            .attachment(
              out.purpose === "offer-pdf" ? "FLUX-offer.pdf" : "evidence.bin",
            )
            .send(Buffer.from(out.bytes, "base64"));
        r.status(Number(op.status) || 200).json(out);
      },
    );
  });
  a.use((e, q, r, next) => {
    const status =
      e.status ||
      (e.parent || e.name.startsWith("Sequelize")
        ? 409
        : e.name === "MulterError"
          ? 400
          : 500);
    r.status(status).json({
      error:
        (!e.type && e.status && e.status < 500) || status === 501
          ? e.message
          : "Request failed or conflicts with stored records",
    });
  });
  return a;
}
module.exports = { app, unsupported };
if (require.main === module)
  (async () => {
    if (
      process.env.NODE_ENV === "production" ||
      !process.argv.includes("--training")
    )
      throw Error("Run npm start for local training only");
    if (process.env.CARUP_ENV && (process.env.CARUP_ENV !== "development" || !process.env.DATABASE_URL))
      throw Error("Development requires an isolated PostgreSQL database");
    const dir = process.env.CARUP_ENV ? "/var/lib/carup-development/keys" : __dirname + "/.training-keys";
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    function readKey(code) {
      const path = dir + "/" + code;
      if (!fs.existsSync(path))
        fs.writeFileSync(path, crypto.randomBytes(32).toString("hex"), {
          flag: "wx",
          mode: 0o600,
        });
      const value = fs.readFileSync(path, "utf8").trim();
      check(/^[a-f0-9]{64}$/.test(value));
      return value;
    }
    const key = readKey("encryption");
    const credentials = Object.fromEntries(
      roles.map((code) => [code, readKey(code)]),
    );
    check(
      new Set([key, ...Object.values(credentials)]).size === roles.length + 1,
    );
    const store = await connect();
    await seed(store);
    if (process.env.FLUX_EXTERNAL_WORKER !== "1")
      require("./services/jobs").start(store);
    const port = process.env.CARUP_ENV ? 4100 : 4000;
    app(store, key, credentials).listen(port, "127.0.0.1", () =>
      console.log(
        `Training API http://127.0.0.1:${port}/api/v1`,
      ),
    );
  })().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
