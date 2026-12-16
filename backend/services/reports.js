const { randomUUID } = require("crypto");
const hash = require("../digest");
async function request(c) {
  const { from, through, report } = c.b;
  c.check(
    ["cases", "conversion"].includes(report) && from <= through,
    "Select cases or conversion and a valid date range",
    422,
  );
  const asOf = new Date();
  const rows = (await c.all("cases"))
    .filter((x) => {
      const date = x.created_at.toISOString().slice(0, 10);
      return x.state !== "draft" && date >= from && date <= through;
    })
    .map((x) => [x.id, x.state, x.revision]);
  const exp = await c.add("report_exports", {
    requested_by: c.actor,
    filters: c.b,
    as_of: asOf,
    state: "queued",
  });
  const cut = await c.add("report_cutoffs", {
    export_id: exp.id,
    projection_version: "1",
    filters_digest: hash(JSON.stringify(c.b)),
    data_through: asOf,
    row_count: rows.length,
  });
  await c.record("snapshot", exp.id, { rows });
  return {
    ...(await require("./jobs").enqueue(c, "report", exp.id, {})),
    cutoffRef: cut.id,
  };
}
async function render(d, j) {
  const exp = await d.one("report_exports", { id: j.entity_id }, true);
  const { rows } = (
    await d.one("records", { kind: "snapshot", parent_id: exp.id })
  ).payload;
  const content =
    exp.filters.report === "cases"
      ? [["caseId", "state", "revision"], ...rows]
      : [
          ["cases", "converted"],
          [
            rows.length,
            rows.filter((x) => ["accepted", "finalized"].includes(x[1])).length,
          ],
        ];
  const csv = content.map((row) => row.join(",")).join("\r\n") + "\r\n";
  const file = await d.add("files", {
    object_key: randomUUID(),
    storage_version: "csv",
    checksum: hash(csv),
    scan_state: "cleared",
    hold: false,
  });
  await d.add("records", {
    actor_id: exp.requested_by,
    kind: "export",
    parent_id: file.id,
    payload: { bytes: Buffer.from(csv).toString("base64") },
  });
  await d.update("report_exports", exp.id, {
    state: "complete",
    file_id: file.id,
  });
  return { exportId: exp.id, fileId: file.id, rows: rows.length };
}
async function grant(c) {
  const x = await c.get("report_exports");
  c.check(
    x.requested_by === c.actor &&
      x.state === "complete" &&
      (await c.one("report_cutoffs", { export_id: x.id, id: c.b.cutoffRef })),
    "Report unavailable",
    403,
  );
  const until = new Date(Date.now() + 300000);
  const a = await c.record("download", x.file_id, { until });
  return {
    id: a.id,
    fileId: x.file_id,
    expiresAt: until,
    state: "granted",
    revision: 1,
  };
}
async function download(c) {
  const grants = await c.all("records", {
    actor_id: c.actor,
    kind: "download",
    parent_id: c.id,
  });
  c.check(
    grants.some((x) => Date.parse(x.payload.until) > Date.now()),
    "Download grant required",
    403,
  );
  return (
    await c.one("records", {
      kind: "export",
      parent_id: c.id,
      actor_id: c.actor,
    })
  ).payload;
}
module.exports = { request, render, grant, download };
