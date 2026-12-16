// Called only from tests/business.mjs on an isolated disposable PostgreSQL instance.
module.exports = async function fixture(inspection_id, file_id) {
  if (
    process.env.FLUX_TEST !== "disposable-browser" ||
    process.env.FLUX_EXTERNAL_WORKER !== "1" ||
    !process.env.DATABASE_URL?.includes("@127.0.0.1:")
  )
    throw Error("Disposable database required");
  const store = await require("./database").connect(),
    jobs = require("./services/jobs");
  try {
    for (let n = 0; n < 100 && (await jobs.run(store)); n++) {}
    await jobs.run(store);
    const data = await store.tx(async (raw) => {
      const bb = await raw.one("branch_brands", { enabled: true });
      const d = require("./security").scopedData(raw, bb, {});
      const invoice = await d.one("invoices", {});
      const item = await d.add("reconciliation_items", {
        invoice_id: invoice.id,
        state: "open",
        reason: "synthetic discrepancy",
      });
      const suggestion = await d.add("ai_reviews", {
        inspection_id,
        file_id,
        job_key: "synthetic",
        model_version: "fixture",
        disposition: "pending",
        result: {},
      });
      return {
        item: item.id,
        suggestion: suggestion.id,
        roleId: (await d.one("roles", { code: "S" })).id,
      };
    });
    return data;
  } finally {
    await store.close();
  }
};
module.exports.failReport = async function (id) {
  if (
    process.env.FLUX_TEST !== "disposable-browser" ||
    process.env.FLUX_EXTERNAL_WORKER !== "1" ||
    !process.env.DATABASE_URL?.includes("@127.0.0.1:")
  )
    throw Error("Disposable database required");
  const store = await require("./database").connect(),
    jobs = require("./services/jobs");
  try {
    if (!id) return await jobs.run(store);
    for (let i = 0; i < 3; i++) {
      const ticket = await jobs.claim(store);
      if (ticket.outbox_id !== id) throw Error("Unexpected job");
      await jobs.finish(store, ticket, true);
      if (i < 2)
        await store.tx((d) =>
          d.update("outbox", id, { available_at: new Date(0) }),
        );
    }
  } finally {
    await store.close();
  }
};
