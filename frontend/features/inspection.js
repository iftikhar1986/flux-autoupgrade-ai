export function appraisal(ctx) {
  let cond = ctx.c.condition || [];
  let summary = ctx.card(
    "Condition · " + ctx.E(ctx.c.model),
    ctx.row("Condition score", ctx.conditionScore(ctx.c) + " / 100") +
      (ctx.c.obsKm != null ? ctx.row("Observed odometer", ctx.c.obsKm + " km") : "") +
      ctx.parts
        .map((l, i) => ctx.row(l, ctx.grades[cond[i] ?? 0] || "—"))
        .join("") +
      ctx.row("Defect severity", ctx.c.severity || "None") +
      ctx.row("Accident", ctx.c.accident) +
      ctx.row("Service", ctx.c.service) +
      ctx.row("Notes", ctx.c.inspection || "—") +
      ctx.pictureList(ctx.c),
  );
  switch (ctx.page) {
    case 25:
      if (ctx.c.stage !== 25) return summary + ctx.guard(25);
      ctx.after.push(
        () =>
          (ctx.$("photo").onchange = (e) =>
            ctx.addPhoto(e.target).catch((err) => ctx.notify(err.message))),
      );
      return (
        ctx.card(
          "Vehicle checklist",
          ctx.fields(
            ctx.N("obsKm", "Observed odometer (km)", ctx.c.obsKm ?? ""),
            ctx.F("kmReason", "Odometer discrepancy explanation", ctx.c.kmReason || ""),
            ...ctx.parts.map((l, i) =>
              ctx.S("part" + i, l, ctx.grades, ctx.grades[cond[i] ?? 0] || ""),
            ),
            ctx.S("severity", "Defect severity", ["None", "Minor", "Major", "Critical"], ctx.c.severity || "None"),
            ctx.F("naReason", "Not applicable reason (if any)", ctx.c.naReason || ""),
          ) +
            ctx.T("notes", "Inspection notes (max 1,000 chars)", ctx.c.inspection, 1000),
        ) +
        ctx.card(
          "Photo evidence",
          ctx.fields(
            ctx.S("angle", "View", [
              "Front",
              "Rear",
              "Left",
              "Right",
              "Interior",
              "Odometer",
            ]),
            '<label>Capture or choose JPEG / PNG<input id=photo type=file accept="image/jpeg,image/png"></label>',
          ) +
            "<div id=gallery>" +
            ctx.pictureList(ctx.c) +
            "</div>" +
            ctx.note(
              "Attach all six views, or record a reason for supervisor review. Upload the same view again to replace it.",
            ) +
            ctx.F("omit", "Missing evidence reason", ctx.c.omit) +
            ctx.cmd(
              ctx.primary("Submit inspection", () => {
                let obsKm = ctx.amount("obsKm", 0, 2000000, true),
                  kmReason = ctx.V("kmReason");
                if (obsKm !== ctx.c.km) {
                  ctx.check(
                    kmReason,
                    "Observed odometer differs from declared (" +
                      ctx.c.km +
                      " km); enter an explanation",
                  );
                }
                let picked = ctx.parts.map((_, i) => ctx.$("part" + i).selectedIndex);
                ctx.check(
                  picked.every((v) => v > 0),
                  "Complete every A–J checklist item",
                );
                let naReason = ctx.V("naReason");
                if (picked.includes(4)) {
                  ctx.check(naReason, "Provide a reason for Not applicable items");
                }
                let severity = ctx.V("severity");
                if (picked.includes(3) && severity === "None") {
                  ctx.check(false, "Select a defect severity for Repair required items");
                }
                let notes = ctx.V("notes");
                ctx.check(
                  notes.length <= 1000,
                  "Inspection notes must be 1,000 characters or fewer",
                );
                let missing = [
                  "Front",
                  "Rear",
                  "Left",
                  "Right",
                  "Interior",
                  "Odometer",
                ].some((t) => !ctx.c.photos.some((p) => p.view === t));
                let reason = missing ? ctx.req("omit") : "";
                if (severity === "Critical" && !reason) {
                  reason = "Critical defect requires supervisor review";
                }
                ctx.c.obsKm = obsKm;
                ctx.c.kmReason = kmReason;
                ctx.c.condition = picked;
                ctx.c.severity = severity;
                ctx.c.naReason = naReason;
                ctx.c.inspection = notes;
                ctx.c.omit = reason;
                ctx.c.cleared = false;
                ctx.c.deds = ctx.costsFor(ctx.c);
                ctx.advance(26, "Inspection submitted");
              }),
            ),
        )
      );
    case 26:
      return ctx.grid(
        summary,
        ctx.c.stage !== 26
          ? ctx.guard(26)
          : ctx.card(
              "Sign-off",
              ctx.c.omit && !ctx.c.cleared
                ? ctx.note("Exception: " + ctx.E(ctx.c.omit)) +
                    ctx.T("why", "Reviewer decision reason") +
                    ctx.cmd(
                      ctx.primary("Allow omission", () => {
                        ctx.check(
                          ctx.role === 3,
                          "Switch to Inspection supervisor",
                        );
                        ctx.c.review = ctx.req("why");
                        ctx.c.waiverByRole = ctx.role;
                        ctx.c.cleared = true;
                        ctx.done("Evidence exception approved", 26, ctx.c);
                      }),
                      ctx.act("Request retake", () => {
                        ctx.req("why");
                        ctx.advance(25, "Retake requested");
                      }),
                    )
                : ctx.C("sign", "I confirm the evidence and checklist") +
                    ctx.cmd(
                      ctx.primary("Sign inspection", () => {
                        ctx.check(
                          ctx.role === 2,
                          "Only an Inspector can sign the inspection",
                        );
                        ctx.check(
                          ctx.c.waiverByRole !== ctx.role,
                          "The supervisor who granted the waiver cannot sign",
                        );
                        ctx.check(ctx.on("sign"), "Confirm the checklist");
                        ctx.c.signed = true;
                        ctx.advance(27, "Inspection signed");
                      }),
                      ctx.to(25, "Review evidence"),
                    ),
            ),
      );
    case 27:
      return (
        ctx.guard(27) ||
        ctx.grid(
          summary,
          ctx.card(
            "Suggested finding",
            ctx.note(
              "Simulated suggestion only. No image analysis is performed.",
            ) +
              ctx.S(
                "view",
                "View",
                ctx.c.photos.length
                  ? ctx.c.photos.map((p) => p.view)
                  : ["Sample front view"],
              ) +
              ctx.cmd(
                ctx.primary("Generate sample suggestion", () => {
                  ctx.c.suggestion = {
                    view: ctx.V("view"),
                    text: "Front bumper · surface scratch",
                    score: "82% · demo",
                  };
                  ctx.advance(28, "Sample finding generated");
                }),
                ctx.act("Use manual checklist", () =>
                  ctx.advance(29, "Manual inspection selected"),
                ),
              ),
          ),
        )
      );
    case 28:
      return (
        ctx.guard(28) ||
        ctx.card(
          "Human verification",
          ctx.row("View", ctx.c.suggestion.view) +
            ctx.row("Sample finding", ctx.c.suggestion.text) +
            ctx.row("Confidence", ctx.c.suggestion.score) +
            ctx.fields(
              ctx.S("action", "Decision", [
                "Accept",
                "Correct",
                "Reject",
                "Defer",
              ]),
              ctx.F("correction", "Corrected description"),
            ) +
            ctx.T("reason", "Reason") +
            ctx.primary("Save decision", () => {
              let a = ctx.V("action"),
                reason = ctx.req("reason"),
                desc =
                  a === "Correct"
                    ? ctx.req("correction")
                    : ctx.c.suggestion.text;
              ctx.c.finding = {
                a,
                reason,
                desc,
              };
              if (a === "Defer") {
                ctx.c.omit = reason;
                ctx.c.cleared = false;
                ctx.c.signed = false;
                return ctx.advance(26, "Finding deferred");
              }
              if (a !== "Reject") {
                ctx.c.inspection += " · " + desc;
                ctx.c.condition[0] = Math.max(1, ctx.c.condition[0]);
                ctx.c.deds = ctx.costsFor(ctx.c);
              }
              ctx.advance(29, "Finding · " + a);
            }),
        )
      );
    case 29:
      return (
        ctx.guard(29) ||
        ctx.card(
          "Comparable vehicle · " +
            ctx.E(ctx.c.year + " " + ctx.c.model + " " + ctx.c.trim),
          ctx.fields(
            ctx.F("source", "Reference source", "Sample dealer guide"),
            ctx.F("date", "Observed on", ctx.today(), "date"),
            ctx.F("trim", "Comparable trim", ctx.c.trim),
            ctx.N("price", "Market value · QAR", ctx.c.base),
          ) +
            ctx.C("right", "I have permission to use this reference") +
            ctx.C("trimMatch", "Documented permitted trim match (if trim differs)") +
            ctx.note(
              "Illustrative reference only. Sample freshness window: 30 days.",
            ) +
            ctx.primary("Use this comparable", () => {
              let refTrim = ctx.req("trim");
              ctx.check(
                refTrim.toLowerCase() === (ctx.c.trim || "").toLowerCase() ||
                  ctx.on("trimMatch"),
                "Comparable trim must match vehicle trim (" +
                  ctx.c.trim +
                  ") unless documented",
              );
              ctx.check(
                ctx.on("right") &&
                  ctx.req("date") <= ctx.today() &&
                  ctx.V("date") >= ctx.days(-30),
                "Check permission and freshness",
              );
              ctx.c.vn =
                ctx.req("source") +
                " · " +
                refTrim +
                " · " +
                ctx.V("date");
              ctx.c.base = ctx.amount("price", 1);
              ctx.advance(30, "Market reference selected");
            }),
        )
      );
    case 30: {
      if (ctx.c.stage !== 30)
        return (
          (ctx.c.deds
            ? ctx.card("Saved valuation", ctx.breakdown(ctx.c))
            : "") + ctx.guard(30)
        );
      let read = () => ({
        base: +ctx.V("base"),
        margin: +ctx.V("margin"),
        deds: ctx.labels.map((_, i) => +ctx.V("d" + i)),
      });
      ctx.after.push(
        () =>
          (ctx.$("sheet").oninput = () => {
            ctx.$("valTotal").textContent = ctx.money(ctx.calc(read()));
          }),
      );
      return (
        "<div class=split><div id=sheet>" +
        ctx.card(
          "Deductions · QAR",
          ctx.fields(
            ctx.N("base", "Market reference", ctx.c.base),
            ctx.N("margin", "Dealer margin", ctx.c.margin),
            ...ctx.labels.map((l, i) => ctx.N("d" + i, l, ctx.c.deds[i])),
          ) +
            ctx.T(
              "vn",
              "Source and explanation",
              ctx.c.vn || "Sample reference · " + ctx.c.model,
            ) +
            ctx.note(
              "Mileage above 50,000 km costs QAR 0.10 per km. Inspect the suggested repair amounts for overlap.",
            ) +
            "<small>Recommended credit</small><b class=big id=valTotal>" +
            ctx.money(ctx.calc(ctx.c)) +
            "</b>" +
            ctx.cmd(
              ctx.primary("Submit for approval", () => {
                let a = read();
                [
                  "base",
                  "margin",
                  ...ctx.labels.map((_, i) => "d" + i),
                ].forEach((k) => ctx.amount(k));
                ctx.check(ctx.calc(a) > 0, "Net credit must be positive");
                Object.assign(ctx.c, a, {
                  vn: ctx.req("vn"),
                  proposedBy: ctx.roles[ctx.role],
                  proposedByRole: ctx.role,
                });
                ctx.c.stage = 32;
                ctx.done(
                  "Credit submitted · " + ctx.money(ctx.calc(ctx.c)),
                  31,
                  ctx.c,
                );
              }),
            ),
        ) +
        "</div>" +
        summary +
        "</div>"
      );
    }
    case 32: {
      let proposed = ctx.c.counter || ctx.calcSafe(ctx.c);
      if (ctx.c.stage !== 32)
        return (
          (ctx.c.approved
            ? ctx.card("Approved credit", ctx.money(ctx.c.approved))
            : "") + ctx.guard(32)
        );
      ctx.after.push(() => {
        if (ctx.$("credit"))
          ctx.$("credit").oninput = () => {
            ctx.$("delta").textContent = ctx.money(
              +ctx.V("credit") - ctx.calc(ctx.c),
            );
          };
      });
      return ctx.grid(
        ctx.card(
          "Valuation",
          ctx.breakdown(ctx.c) +
            ctx.row("Basis", ctx.c.vn || "Sample price guide") +
            ctx.to(25, "Review inspection"),
        ),
        ctx.needRole(1) ||
          ctx.card(
            "Credit decision",
            ctx.row("Delegated limit", ctx.money(ctx.w.limit)) +
              ctx.row("Requested credit", ctx.money(proposed)) +
              ctx.N("credit", "Final credit · QAR", proposed) +
              ctx.line(
                "Override",
                "<span id=delta>" +
                  ctx.money(proposed - ctx.calc(ctx.c)) +
                  "</span>",
              ) +
              ctx.T("why", "Decision reason") +
              ctx.cmd(
                ctx.primary("Approve", () => {
                  let original = ctx.calc(ctx.c),
                    v = ctx.amount("credit", 1, ctx.w.limit),
                    reason = ctx.req("why");
                  ctx.check(
                    ctx.c.proposedByRole !== ctx.role,
                    "Proposer cannot approve their own valuation",
                  );
                  ctx.check(
                    !ctx.w.limitEnd || ctx.w.limitEnd >= ctx.today(),
                    "Authority expired",
                  );
                  ctx.yes(
                    "Approve " + ctx.money(v) + " for " + ctx.id(ctx.c) + "?",
                  );
                  ctx.c.approved = v;
                  ctx.c.reason = reason;
                  ctx.c.counter = null;
                  let diff = v - original;
                  ctx.advance(
                    33,
                    "Credit approved · " +
                      ctx.money(v) +
                      (diff
                        ? " (override " +
                          (diff > 0 ? "+" : "") +
                          ctx.money(diff) +
                          ")"
                        : ""),
                    {
                      before: ctx.money(original),
                      after: ctx.money(v),
                      reason,
                    },
                  );
                }),
                ctx.act("Return", () => {
                  ctx.c.vn = (ctx.c.vn || "") + " · " + ctx.req("why");
                  ctx.advance(30, "Valuation returned");
                }),
                ctx.act("Reject", () => {
                  ctx.c.feedback = ctx.req("why");
                  ctx.c.decision = "Credit declined";
                  ctx.advance(43, "Credit declined");
                }),
              ),
          ),
      );
    }
  }
}
