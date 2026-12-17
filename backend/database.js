const firstRow = require("./first-row");
const { Sequelize, DataTypes: D } = require("sequelize"),
  fs = require("node:fs"),
  path = require("node:path"),
  { Duplex } = require("node:stream");
const { init, scoped } = require("./models");
const tenant =
  process.env.FLUX_TENANT || "00000000-0000-4000-8000-000000000001";
const branch =
  process.env.FLUX_BRANCH || "00000000-0000-4000-8000-000000000002";
const sql = (n) =>
  fs.readFileSync(path.join(__dirname, "sql", n + ".sql"), "utf8");
async function connect(memory = false) {
  let db, engine;
  if (process.env.DATABASE_URL && !memory) {
    db = new Sequelize(process.env.DATABASE_URL, { logging: false });
  } else {
    const { PGlite } = require("@electric-sql/pglite");
    engine = new PGlite(
      memory ? "memory://" : path.join(__dirname, ".data-services"),
    );
    await engine.waitReady;
    if (
      !(await engine.query("SELECT to_regclass('flux.tenants') AS t")).rows[0].t
    )
      await engine.exec(
        "BEGIN;" +
          ["001", "002", "003", "004", "005"].map(sql).join("\n") +
          "COMMIT;",
      );
    await engine.exec(`DO $$ BEGIN IF NOT EXISTS(SELECT FROM pg_roles WHERE rolname='flux_local') THEN CREATE ROLE flux_local; END IF; END $$;
 GRANT USAGE ON SCHEMA flux,flux_api TO flux_local;
 GRANT SELECT,INSERT,UPDATE ON ALL TABLES IN SCHEMA flux,flux_api TO flux_local; REVOKE UPDATE ON flux_api.bindings,flux.audit_events,flux_api.records FROM flux_local;`);
    class Local extends Duplex {
      setNoDelay() {}
      setKeepAlive() {}
      connect() {
        engine.waitReady.then(() => this.emit("connect"));
      }
      _read() {}
      _write(chunk, enc, cb) {
        if (chunk[0] === 88) {
          this.push(null);
          cb();
          return;
        }
        engine.execProtocolRaw(chunk).then((bytes) => {
          if (bytes.length) this.push(Buffer.from(bytes));
          cb();
        }, cb);
      }
    }
    db = new Sequelize("postgres", "postgres", null, {
      dialect: "postgres",
      dialectOptions: { stream: () => new Local() },
      pool: { max: 1, idle: 600000 },
      logging: false,
    });
  }
  const models = init(db);
  models.records = db.define(
    "api_records",
    {
      id: { type: D.UUID, defaultValue: D.UUIDV4, primaryKey: true },
      tenant_id: D.UUID,
      branch_id: D.UUID,
      actor_id: D.UUID,
      parent_id: D.UUID,
      kind: D.TEXT,
      payload: D.JSONB,
      created_at: { type: D.DATE, defaultValue: D.NOW },
    },
    { tableName: "records", schema: "flux_api", timestamps: false },
  );
  async function tx(fn) {
    return scoped(db, tenant, branch, async (transaction) => {
      const query = (s, bind = []) =>
        db.query(s, { bind, transaction }).then((r) => r[0]);
      if (engine) await query("SET LOCAL ROLE flux_local");
      const scope = (n) =>
        n === "tenants"
          ? { id: tenant }
          : {
              tenant_id: tenant,
              ...(models[n].rawAttributes.branch_id
                ? { branch_id: branch }
                : {}),
            };
      const all = (n, w = {}, extra = {}) =>
        models[n].findAll({
          raw: true,
          transaction,
          where: { ...w, ...scope(n) },
          ...extra,
        });
      const one = firstRow(all);
      const add = async (n, data) =>
        (await models[n].create({ ...data, ...scope(n) }, { transaction })).get(
          { plain: true },
        );
      const update = async (n, id, data) => {
        const [count, rows] = await models[n].update(data, {
          where: { id, ...scope(n) },
          transaction,
          returning: true,
        });
        if (!count)
          throw Object.assign(Error("Record unavailable"), { status: 404 });
        return rows[0].get({ plain: true });
      };
      return fn({ all, one, add, update, query, tenant, branch, models });
    });
  }
  return {
    db,
    engine,
    tx,
    close: async () => {
      await db.close();
      if (engine) await engine.close();
    },
  };
}
module.exports = { connect, sql };
