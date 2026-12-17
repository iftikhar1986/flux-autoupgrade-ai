import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ops from "../design/api.json" with { type: "json" };
import routes from "../lib/routes.json" with { type: "json" };
const url = process.env.BASE_URL || "http://127.0.0.1:3091";
const backend = fs.existsSync("../backend") ? "../backend" : "../flux-api";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const tabs = {},
  users = {};
async function login(role) {
  if (tabs[role]) return tabs[role];
  const p = (tabs[role] = await browser.newPage());
  p.setDefaultTimeout(4500);
  p.on("pageerror", (e) => {
    console.error(e.message.slice(0, 90));
    process.exitCode = 1;
  });
  await p.goto(url + routes[1]);
  await p.locator(".fluxLive select[aria-label=Role]").selectOption(role);
  await p
    .locator("[name=secret]")
    .fill(fs.readFileSync(backend + "/.training-keys/" + role, "utf8").trim());
  await p.getByRole("button", { name: "Connect", exact: true }).click();
  await p
    .locator(".fluxLive [role=status]")
    .filter({ hasText: "Connected as" })
    .waitFor();
  users[role] = await p.evaluate(() => JSON.parse(sessionStorage.fluxRefs));
  return p;
}
async function call(i, body = {}, id, rev = 1, status, role = ops[i].roles[0]) {
  const op = ops[i],
    p = await login(role);
  console.log("Run", i, role);
  await p.goto(url + routes[+op.screen.slice(2)] + "#api" + i, {
    waitUntil: "domcontentloaded",
  });
  const select = p.locator("select[aria-label=Operation]");
  await select.waitFor();
  await select.selectOption(String(i));
  const form = p.locator("#transaction");
  await form.waitFor();
  for (const [name, v] of Object.entries({ ...body, _id: id, _rev: rev })) {
    if (v == null) continue;
    const input = form.locator('[name="' + name + '"]');
    if (name === "_rev" && !(await input.count())) continue;
    if (name === "file") await input.setInputFiles(v);
    else if (await input.evaluate((e) => e.tagName === "SELECT"))
      await input.selectOption(String(v));
    else await input.fill(String(v));
  }
  const response = p.waitForResponse(
    (r) =>
      new URL(r.url()).pathname ===
        "/api/v1" + op.path.replace("{id}", String(id)) &&
      r.request().method() === op.method,
  );
  await p.locator("button[form=transaction]").click();
  const r = await response;
  if (i === 90) {
    assert.equal(r.status(), 200);
    assert.match((await r.body()).toString(), /caseId/);
    console.log("Verified", i, 200);
    return;
  }
  const out = await r.json();
  assert.equal(
    r.status(),
    status || +op.status,
    op.path + " " + JSON.stringify(out).slice(0, 130),
  );
  if (i !== 1)
    await p
      .locator(".fluxLive [role=status]")
      .filter({ hasText: String(r.status()) })
      .waitFor();
  console.log("Verified", i, r.status());
  return out;
}
async function check(i, ...args) {
  try {
    return await call(i, ...args);
  } catch (e) {
    console.error("Failed", i, e.message.slice(0, 160));
    process.exitCode = 1;
    return {};
  }
}
try {
  await login("S");
  const { campaignId, policyId, stockId, sampleFiles } = users.S;
  const customer = { displayName: "Test customer", contact: "synthetic" },
    vehicleKey = "T" + Date.now(),
    trim = "Style";
  const customerId = (await call(31, customer)).id;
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
  const { id: inspectionId, checklist } = await call(51, {
    caseId,
    checklistVersion: process.env.FLUX_INSPECTION_TEMPLATE==="srs"?2:1,
  });
  const evidenceIds = sampleFiles.slice(0, 6);
  await call(
    53,
    { inspectionId, checklistVersion: process.env.FLUX_INSPECTION_TEMPLATE==="srs"?2:1, evidenceIds },
    caseId,
    1,
    412,
  );
  await call(
    53,
    { inspectionId, checklistVersion: process.env.FLUX_INSPECTION_TEMPLATE==="srs"?2:1, evidenceIds },
    caseId,
    2,
    409,
  );
  for (const [j, itemCode] of checklist.entries())
    await call(
      50,
      { inspectionId, itemCode, score: 90, evidenceIds: [evidenceIds[j%6]] },
      caseId,
      2,
    );
  await check(54, { resolution: "confirm", reason: "checked" }, inspectionId);
  await call(53, { inspectionId, checklistVersion: process.env.FLUX_INSPECTION_TEMPLATE==="srs"?2:1, evidenceIds }, caseId, 2);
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
      process.env.ALTERNATE_APPROVAL ? 67 : 66,
      { decision: "approve", approvedCredit: "48000.00", reason: "test" },
      process.env.ALTERNATE_APPROVAL ? v.id : task.id,
    )
  ).id;
  await check(71, {}, caseId);
  await check(72, {}, caseId);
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
  await check(
    76,
    { deposit: "100.00", charges: "20.00", months: 12, termsRef: "test" },
    offer.id,
  );
  await check(75, {}, offer.id);
  const { pairDigest } = await call(77, undefined, offer.id);
  const postingId = (await call(93, { pairDigest }, offer.id)).id;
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
    if (x.method === "GET" && !x.path.includes("{")) await call(i);

  const { membershipId, brandId, branch: branchId, tenant } = users.S;
  await check(4, { membershipId, branchId, brandId });
  for (const [i, id] of [
    [9, tenant],
    [18, branchId],
    [26, membershipId],
    [32, customerId],
    [37, vehicleId],
    [40, campaignId],
    [49, caseId],
    [52, inspectionId],
    [55, inspectionId],
    [61, v.id],
    [65, task.id],
    [69, reservationId],
    [73, caseId],
    [79, offer.id],
    [81, caseId],
    [85, caseId],
    [88, offer.id],
    [91, postingId],
  ])
    await check(i, {}, id);
  await check(
    33,
    {
      purpose: "marketing",
      channel: "email",
      granted: false,
      evidenceRef: "test",
      effectiveAt: new Date().toISOString(),
    },
    customerId,
  );
  await check(104, { customerId, purpose: "test", reason: "hold" });
  assert.equal((await check(117, {}, customerId)).disposal, "blocked");
  const note = (await check(94)).items?.[0];
  if (note) await check(95, { read: true }, note.id);
  const sub = await check(11);
  const bill = await check(12, { planId: sub.planId });
  const exp = await check(99, {
    report: "cases",
    branchId,
    from: "2025-01-01",
    through: "2099-01-01",
  });
  let roleId = process.env.TEST_ROLE_ID;
  if (process.env.FLUX_TEST === "disposable-browser") {
    const fixture = (await import("../" + backend + "/browser-fixture.js"))
      .default;
    const f = await fixture(inspectionId, sampleFiles[0]);
    roleId = f.roleId;
    await check(
      14,
      { reason: "review test", disposition: "investigate" },
      f.item,
    );
    await check(57, {}, f.suggestion);
    await check(58, { decision: "defer", reason: "test review" }, f.suggestion);
    const retry = await call(99, {
      report: "conversion",
      branchId,
      from: "2025-01-01",
      through: "2099-01-01",
    });
    await fixture.failReport(retry.jobId);
    const alert = (await call(96)).items.find((a) =>
      a.incidentKey.includes(retry.jobId),
    );
    await check(97, { note: "test" }, alert.id);
    await check(87, { step: "report", reason: "recovery" }, retry.jobId);
    await fixture.failReport();
    assert.equal(
      (await call(7, {}, retry.jobId, 1, 200, "M")).status,
      "complete",
    );
  }
  const data = {
    margin: 800,
    deductionPerPoint: 50,
    effectiveAt: new Date(Date.now() + 86400000).toISOString(),
  };
  const proposal = await check(115, data, policyId);
  const decision = { decision: "approve", reason: "Policy test" };
  await check(114, decision, proposal.reviewId, 1, 403, "A");
  await check(114, decision, proposal.reviewId, 1, 200, "M");
  await check(
    106,
    { reviewId: proposal.reviewId, effectiveAt: data.effectiveAt },
    policyId,
  );
  await check(108, {
    purpose: "offer",
    language: "en",
    body: "Test",
    effectiveAt: data.effectiveAt,
  });
  const upload = await check(
    89,
    { purpose: "vehicle-csv", file: backend + "/vehicle-sample.csv" },
    null,
    1,
    undefined,
    "O",
  );
  const batch = await check(110, {
    fileId: upload.id,
    source: "vehicles",
    mappingVersion: 1,
  });
  if (batch.id) {
    await check(111, {}, batch.id);
    await check(112, { reviewId: batch.reviewId }, batch.id, 1, 409);
    await check(114, decision, batch.reviewId, 1, 200, "U");
    await check(112, { reviewId: batch.reviewId }, batch.id);
  }
  await check(7, {}, bill.jobId, 1, 200, "B");
  await check(86, {}, exp.jobId);
  const job = await check(7, {}, exp.jobId, 1, 200, "M");
  if (job.status === "complete") {
    const grant = await check(101, { cutoffRef: exp.cutoffRef }, exp.id);
    await check(90, {}, grant.fileId, 1, 200, "M");
  }
  const second = await check(36, {
    vehicleKey: vehicleKey + "X",
    make: "Skoda",
    model: "Rapid",
    modelYear: 2021,
    trim,
  });
  await check(35, {
    vehicleId: second.id,
    customerId,
    proofId: sampleFiles[6],
  });
  const draft = await check(43, {
    campaignId,
    vehicleId: second.id,
    customerId,
  });
  const edit = await login("S");
  await edit.goto(url + routes[23] + "#api44");
  await edit.locator("#transaction [name=mileageKm]").fill("40000");
  await edit.getByText(/Saved revision 2/).waitFor();
  assert.equal((await call(45, {}, draft.id)).payload.mileageKm, 40000);
  console.log("Verified", 44, 200);
  console.log("PASS autosaved partial draft restored");
  const submitted = await check(46, {
    customerId,
    vehicleKey: vehicleKey + "X",
    campaignId,
    mileageKm: 40100,
    serviceHistory: "full",
    accidentHistory: "none",
  });
  assert.equal(submitted.id, draft.caseId);
  await check(45, {}, draft.id, 1, 409);
  await check(48, { reason: "test" }, submitted.id, submitted.revision);
  const newBranch = await check(17, {
    name: "Test branch",
    timeZone: "Asia/Qatar",
  });
  assert.ok(newBranch.id && newBranch.id !== branchId);
  assert.ok(!(await call(16)).items.some((row) => row.id === newBranch.id));
  const campaign = await check(39, {
    code: "QA" + Date.now(),
    branchId,
    brandId,
    models: ["Rapid"],
    trims: ["Style"],
    fromYear: 2020,
    throughYear: 2023,
    startsOn: "2025-01-01",
    endsOn: "2099-01-01",
    policyId,
  });
  if (campaign.reviewId) {
    await check(114, decision, campaign.reviewId, 1, 200, "A");
    await check(41, { reviewId: campaign.reviewId }, campaign.id);
  }
  const tenantReview = await check(
    10,
    { status: "active", reason: "check" },
    tenant,
  );
  if (tenantReview.id) await check(114, decision, tenantReview.id, 1, 200, "A");
  const grantReview = await check(
    27,
    {
      branchId,
      brandId,
      ceiling: "5000.00",
      expiresAt: data.effectiveAt,
      reason: "training",
    },
    membershipId,
  );
  if (grantReview.id) await check(114, decision, grantReview.id, 1, 200, "X");

  if (roleId) {
    const role = await check(24, {}, roleId);
    const invite = await check(21, {
      identityRef: "sample-invite",
      roleId,
      branchId,
    });
    const invited = await check(114, decision, invite.reviewId, 1, 200, "X");
    if (invited.membershipId) {
      const assignment = await check(
        19,
        {
          brandId,
          membershipId: invited.membershipId,
          effectiveAt: data.effectiveAt,
        },
        branchId,
      );
      await check(114, decision, assignment.reviewId, 1, 200, "X");
    }
    const change = await check(
      25,
      { actions: role.permissions, reason: "retain current permissions" },
      roleId,
    );
    await check(114, decision, change.reviewId, 1, 200, "X");
  }

  const subject = await check(0, {}, null, 1, 200, "V");
  const sessions = await check(22, {}, subject.userId);
  if (sessions.items?.length)
    await check(
      23,
      { sessionIds: [sessions.items[0].id], reason: "test" },
      subject.userId,
    );
  const disable = await check(116, { reason: "offboarding" }, subject.userId);
  await check(114, decision, disable.id, 1, 200, "X");
  await check(1);
} finally {
  await browser.close();
}
