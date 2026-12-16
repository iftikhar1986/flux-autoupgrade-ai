const { randomUUID } = require("crypto");
async function notify(d, actor, event) {
  const n = await d.add("notifications", {
    recipient_id: actor,
    event_key: event,
    channel: "app",
    template_version: "1",
    state: "unread",
  });
  await require("./jobs").enqueue({ ...d, actor }, "mail", n.id, {});
  return n;
}
async function mail(d, j) {
  const n = await d.one("notifications", { id: j.entity_id });
  const recipient = await d.one("memberships", {
    id: n.recipient_id,
    enabled: true,
  });
  if (!recipient) throw Error("Recipient inactive");
  await d.add("records", {
    actor_id: n.recipient_id,
    kind: "mail-preview",
    parent_id: n.id,
    payload: { subject: "FLUX activity", text: n.event_key },
  });
  await d.add("mail_attempts", {
    notification_id: n.id,
    attempt_no: j.attempts,
    state: "preview",
  });
  return { state: "preview", notificationId: n.id };
}
async function alert(d, j) {
  const a = await d.add("alerts", {
    incident_key: "worker:" + j.id + ":" + j.attempts,
    severity: "error",
    state: "open",
  });
  await d.add("alert_events", {
    alert_id: a.id,
    kind: "raised",
    reason: "Job exhausted retries",
    occurred_at: new Date(),
  });
}
async function workflow(c) {
  const events = await c.all("case_events", {
    operation_key: c.k,
    actor_id: c.actor,
  });
  for (const event of events) {
    const row = await c.one("cases", { id: event.case_id });
    if (row.revision !== event.revision) continue;
    let saga = await c.one("sagas", { case_id: row.id, kind: "trade" }, true);
    if (!saga)
      saga = await c.add("sagas", {
        case_id: row.id,
        kind: "trade",
        revision: row.revision,
        state: row.state,
      });
    else
      saga = await c.update("sagas", saga.id, {
        revision: row.revision,
        state: row.state,
      });
    if (
      await c.one("saga_steps", { saga_id: saga.id, operation_key: event.id })
    )
      continue;
    const n = await notify(
      c,
      row.owner_id,
      "Case " + row.id + " · " + row.state + " · " + row.revision,
    );
    await c.add("saga_steps", {
      saga_id: saga.id,
      operation_key: event.id,
      step: row.state,
      state: "complete",
      result: { notificationId: n.id },
    });
  }
}
module.exports = { notify, mail, alert, workflow };
