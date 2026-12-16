const assert = require("node:assert/strict");
const withApi = require("./test-api");
withApi(async ({ store, url, users, call, ops }) => {
  const jobs = require("./services/jobs");
  const subscription = await call(11);
  const bill = await call(12, { planId: subscription.planId });
  assert.equal(bill.status, "queued");
  const claim = await jobs.claim(store);
  assert(claim);
  await assert.rejects(
    jobs.finish(store, { ...claim, lease_token: crypto.randomUUID() }),
  );
  await jobs.finish(store, claim);
  assert.equal((await call(11)).revision, 2);
  assert.equal(
    (await call(7, undefined, bill.jobId, 1, 200, "B")).result.state,
    "renewed",
  );
  const exp = await call(99, {
    report: "cases",
    branchId: users.M.branch,
    from: "2025-01-01",
    through: "2099-01-01",
  });
  assert.equal(await jobs.run(store), true);
  const report = await call(7, undefined, exp.jobId, 1, 200, "M");
  assert.equal(report.status, "complete");
  await call(90, undefined, report.result.fileId, 1, 403, "M");
  const grant = await call(101, { cutoffRef: exp.cutoffRef }, exp.id);
  const dl = await fetch(url + "/files/" + grant.fileId + "/content", {
    headers: { Authorization: "Bearer " + users.M.token },
  });
  assert.equal(dl.status, 200);
  assert.match(await dl.text(), /caseId/);
  const data = {
    margin: 800,
    deductionPerPoint: 50,
    effectiveAt: new Date(Date.now() + 86400000).toISOString(),
  };
  const proposal = await call(115, data, users.M.policyId);
  const decision = { decision: "approve", reason: "Policy test" };
  await call(114, decision, proposal.reviewId, 1, 403, "A");
  await call(114, decision, proposal.reviewId, 1, 200, "M");
  await call(114, decision, proposal.reviewId, 1, 409, "M");
  const applied = await call(
    106,
    { reviewId: proposal.reviewId, effectiveAt: data.effectiveAt },
    users.M.policyId,
  );
  assert.equal(applied.revision, 2);
  const form = new FormData();
  form.set("purpose", "vehicle-csv");
  form.set(
    "file",
    new Blob([
      "vehicleKey,make,model,year,trim\nEXAMPLE-1,Skoda,Rapid,2020,Style\n",
    ]),
    "sample.csv",
  );
  const res = await fetch(url + "/files", {
    method: "POST",
    body: form,
    headers: {
      Authorization: "Bearer " + users.O.token,
      "X-CSRF-Token": users.O.csrf,
      "Idempotency-Key": crypto.randomUUID(),
    },
  });
  const upload = await res.json();
  assert.equal(res.status, Number(ops[89].status), JSON.stringify(upload));
  const batch = await call(110, {
    fileId: upload.id,
    source: "vehicles",
    mappingVersion: 1,
  });
  await call(112, { reviewId: batch.reviewId }, batch.id, 1, 409);
  await call(114, decision, batch.reviewId, 1, 200, "U");
  const appliedBatch = await call(112, { reviewId: batch.reviewId }, batch.id);
  assert.equal(appliedBatch.count, 1);
  assert((await call(34)).items.some((v) => v.vehicleKey === "EXAMPLE-1"));
  for (let i = 0; i < 10 && (await jobs.run(store)); i++) {}
  await store.tx(async (d) => {
    assert((await d.all("mail_attempts", { state: "preview" })).length >= 2);
    assert.equal((await d.all("outbox", { state: "queued" })).length, 0);
  });
  const retryReport = await call(99, {
    report: "conversion",
    branchId: users.M.branch,
    from: "2025-01-01",
    through: "2099-01-01",
  });
  for (let j = 0; j < 3; j++) {
    const ticket = await jobs.claim(store);
    assert.equal(ticket.outbox_id, retryReport.jobId);
    const outcome = await jobs.finish(store, ticket, true);
    if (j < 2)
      await store.tx((d) =>
        d.update("outbox", retryReport.jobId, { available_at: new Date(0) }),
      );
    else assert.equal(outcome, "failed");
  }
  assert(
    (await call(96)).items.some((a) =>
      a.incidentKey.includes(retryReport.jobId),
    ),
  );
  await call(
    87,
    { step: "report", reason: "test recovery" },
    retryReport.jobId,
  );
  await jobs.run(store);
  assert.equal(
    (await call(7, undefined, retryReport.jobId, 1, 200, "M")).status,
    "complete",
  );
  const subject = await call(0, undefined, null, 1, 200, "V");
  const disable = await call(116, { reason: "offboarding" }, subject.userId);
  await call(114, decision, disable.id, 1, 200, "X");
  await call(0, undefined, null, 1, 401, "V");
  const client = await call(31, { displayName: "Retention example" });
  await call(104, { customerId: client.id, purpose: "test", reason: "hold" });
  assert.equal((await call(117, undefined, client.id)).disposal, "blocked");
  console.log(
    "PASS billing, lease fencing, export grants, review separation, policy version, controlled CSV apply and local mail",
  );
}).catch((e) => {
  console.error(e.message, e.stack?.slice(0, 500));
  process.exit(1);
});
