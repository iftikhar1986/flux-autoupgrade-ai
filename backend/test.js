const assert = require("node:assert/strict");
const withApi = require("./test-api");
withApi(async ({ store, url, users, call, ops }) => {
  const { campaignId, policyId, stockId, sampleFiles } = users.S;
  const customer = { displayName: "Test customer", contact: "synthetic" },
    vehicleKey = "TEST1",
    trim = "Style";
  await call(31, customer, null, 1, 403, "I");
  const customerId = (await call(31, customer, null, 1, 201, "S", "repeat")).id;
  assert.equal(
    customerId,
    (await call(31, customer, null, 1, 201, "S", "repeat")).id,
  );
  await call(31, { displayName: "changed" }, null, 1, 409, "S", "repeat");
  await call(
    31,
    { displayName: " TEST   customer ", contact: "synthetic" },
    null,
    1,
    409,
  );
  const template = {
    purpose: "reference",
    language: "en",
    body: "current",
    effectiveAt: "2020-01-01T00:00:00Z",
  };
  const current = await call(108, template);
  const future = await call(108, {
    ...template,
    body: "future",
    effectiveAt: "2099-01-01T00:00:00Z",
  });
  assert(!(await call(107)).items.some((x) => x.id === current.id));
  for (const version of [current, future])
    await call(
      114,
      { decision: "approve", reason: "Reviewed" },
      version.reviewId,
      1,
      200,
      "M",
    );
  const active = (await call(107)).items;
  assert(
    active.some((x) => x.id === current.id) &&
      !active.some((x) => x.id === future.id),
  );
  assert.equal(future.revision, 2);
  const vehicleId = (
    await call(36, {
      vehicleKey,
      make: "Skoda",
      model: "Rapid",
      modelYear: 2021,
      trim,
    })
  ).id;
  await call(35, { vehicleId, customerId, proofId: sampleFiles[6] });
  const second = await call(36, {
    vehicleKey: "QA2",
    make: "Skoda",
    model: "Rapid",
    modelYear: 2021,
    trim,
  });
  await call(35, {
    vehicleId: second.id,
    customerId,
    proofId: sampleFiles[6],
  });
  const draft = await call(43, {
    customerId,
    campaignId,
    vehicleId: second.id,
  });
  await call(44, { mileageKm: 123 }, draft.id);
  assert.equal((await call(45, undefined, draft.id)).payload.mileageKm, 123);
  await call(44, { mileageKm: 42 }, draft.id, 1, 412);
  for (const index of [28, 29, 98]) assert.equal((await call(index)).total, 0);
  await call(
    60,
    {
      vehicleId,
      source: "sample",
      trim,
      amount: "50000.00",
      asOf: "2000-01-01",
      rightsRef: "training",
    },
    null,
    1,
    409,
  );
  console.log(
    "PASS duplicate contact, template scheduling, partial draft, stale edit, draft totals, stale market price",
  );
  const caseId = (
    await call(46, {
      customerId,
      vehicleKey,
      campaignId,
      mileageKm: 40000,
      serviceHistory: "full",
      accidentHistory: "none",
    })
  ).id;
  const version = process.env.FLUX_INSPECTION_TEMPLATE === "srs" ? 2 : 1;
  const { id: inspectionId, checklist } = await call(51, {
    caseId,
    checklistVersion: version,
  });
  assert.equal(checklist.length, version === 2 ? 66 : 6);
  const evidenceIds = sampleFiles.slice(0, 6);
  await call(
    53,
    { inspectionId, checklistVersion: version, evidenceIds },
    caseId,
    1,
    412,
  );
  await call(
    53,
    { inspectionId, checklistVersion: version, evidenceIds },
    caseId,
    2,
    409,
  );
  for (const [j, itemCode] of checklist.entries())
    await call(
      50,
      {
        inspectionId,
        itemCode,
        score: 90,
        evidenceIds: [evidenceIds[j % 6]],
      },
      caseId,
      2,
    );
  await call(
    53,
    { inspectionId, checklistVersion: version, evidenceIds },
    caseId,
    2,
  );
  const referenceId = (
    await call(60, {
      vehicleId,
      trim,
      source: "sample",
      amount: "50000.00",
      asOf: new Date().toISOString().slice(0, 10),
      rightsRef: "training",
    })
  ).id;
  const v = await call(62, { inspectionId, referenceId, policyId }, caseId, 3);
  assert.equal(Number(v.suggested), 48000);
  const task = await call(64, { caseId }, v.id);
  const approvalId = (
    await call(
      66,
      { decision: "approve", approvedCredit: "48000.00", reason: "test" },
      task.id,
    )
  ).id;
  const reservationId = (await call(70, { stockId, caseId })).id;
  const financeReviewId = (
    await call(
      74,
      {
        settlementRef: "test",
        verifiedAmount: "1000.00",
        outcome: "verified",
        reason: "test",
      },
      caseId,
      6,
    )
  ).id;
  const offer = await call(
    78,
    {
      caseId,
      approvalId,
      stockId,
      reservationId,
      financeReviewId,
      termsRef: "test",
      fees: "500.00",
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
    },
    null,
    6,
  );
  assert.equal(+offer.balance, 64000);
  if (process.env.TEST_CANCEL === "1") {
    await call(48, { reason: "Customer withdrawal" }, caseId, 6);
    assert.equal((await call(47, undefined, caseId)).state, "cancelled");
    assert.equal((await call(77, undefined, offer.id)).state, "cancelled");
    assert((await call(69, undefined, reservationId)).releasedAt);
    console.log(
      "PASS approved cancellation, stock release and offer invalidation",
    );
    return;
  }
  const { pairDigest } = await call(77, undefined, offer.id);
  const postingId = (await call(93, { pairDigest }, offer.id)).id;
  const artifacts = (await call(88, undefined, offer.id)).items;
  assert.deepEqual(artifacts.map((x) => x.locale).sort(), ["ar", "en"]);
  for (const file of artifacts) {
    const dl = await fetch(url + "/files/" + file.fileId + "/content", {
      headers: { Authorization: "Bearer " + users.S.token },
    });
    assert.equal(dl.status, 200);
    const bytes = Buffer.from(await dl.arrayBuffer());
    assert.equal(
      (await require("pdf-lib").PDFDocument.load(bytes)).getPageCount(),
      1,
    );
    if (process.env.PDF_PREVIEW_DIR)
      require("fs").writeFileSync(
        require("path").join(process.env.PDF_PREVIEW_DIR, file.locale + ".pdf"),
        bytes,
      );
  }
  console.log("PASS English and Arabic PDF retrieval");
  const handoffId = (
    await call(
      92,
      { postingId, channel: "print", confirmed: true, simulated: true },
      offer.id,
    )
  ).id;
  await call(
    80,
    { handoffId, outcome: "accepted", eventAt: new Date().toISOString() },
    offer.id,
    1,
  );
  assert.equal((await call(47, undefined, caseId)).state, "accepted");
  for (const [i, x] of ops.entries())
    if (x.method === "GET" && !x.path.includes("{") && users[x.roles[0]])
      await call(i);
  console.log(
    "PASS: training offer accepted, access, stale version, evidence, replay, collections",
  );
}).catch((e) => {
  console.error(e.message, e.stack?.slice(0, 350));
  process.exit(1);
});
