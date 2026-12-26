export function exchange(ctx) {
  let o = ctx.last(ctx.c),
    i = ctx.c.offers.length - 1;
  if (ctx.page === 43)
    return ctx.grid(
      ctx.card(
        ctx.id(ctx.c) + " · " + ctx.E(ctx.state(ctx.c)),
        ctx.cmd(
          ctx.c.stage !== 43
            ? ctx.to(
                ctx.c.stage,
                "Resume " + ctx.titles[ctx.c.stage],
                "primary",
              )
            : ctx.to(23),
          ctx.to(44),
          ctx.to(45),
        ) +
          "<div class=ledger>" +
          ctx.c.history.map((t) => "<div>" + ctx.E(t) + "</div>").join("") +
          "</div>",
      ),
      ctx.card(
        "Case summary",
        ctx.row("Customer", ctx.c.name) +
          ctx.row("Owner", ctx.c.owner) +
          ctx.row("Campaign", ctx.c.campaign) +
          ctx.row("Vehicle", ctx.c.model) +
          ctx.row("Offer revisions", ctx.c.offers.length) +
          ctx.row("Recorded response", ctx.c.feedback || "Pending") +
          ctx.row("Exchange", ctx.c.completed || "Pending") +
          ctx.to(51),
      ),
    );
  if (ctx.page === 44)
    return ctx.card(
      "Reconciliation controls",
      ctx.row("Last confirmed", ctx.c.history.at(-1)) +
        ctx.row(
          "Hold",
          ctx.holds(ctx.c) ? ctx.time(ctx.c.hold.until) : "No current hold",
        ) +
        ctx.row(
          "Worker outcome",
          ctx.w.recovered ? "Reconciled" : "Unverified",
        ) +
        ctx.T("why", "Recovery evidence") +
        ctx.cmd(
          ctx.primary(
            "Reconcile worker",
            () => {
              let t = ctx.req("why");
              ctx.w.attempts.push("Reconciled · " + t);
              ctx.w.recovered = true;
              ctx.done("Reconciliation confirmed", 4, ctx.c);
            },
            !!ctx.w.recovered,
          ),
          ctx.act("Request replacement hold", () => {
            ctx.check(
              !ctx.c.decision && ctx.c.approved,
              "Requires an approved, open case",
            );
            ctx.req("why");
            delete ctx.c.hold;
            ctx.advance(33, "Hold replacement requested");
          }),
          ctx.to(48),
          ctx.to(43),
        ),
    );
  if (ctx.page === 39 || ctx.page === 45) {
    let draft = ctx.page === 39 && ctx.c.stage === 39;
    if (!draft && !o)
      return ctx.deny("No offer has been issued for this case.", ctx.c.stage);
    if (draft && !ctx.c.draftOffer) {
      let now = Date.now();
      ctx.c.draftOffer = {
        ...ctx.quote(),
        created: now,
        until: now + ctx.c.valid * 86400000,
        terms: ctx.c.plan,
      };
    }
    let j = draft
        ? i + 1
        : ctx.page === 45 && ctx.docIndex >= 0 && ctx.docIndex <= i
          ? ctx.docIndex
          : i,
      doc = draft ? ctx.c.draftOffer : ctx.c.offers[j],
      ar = ctx.language === "Arabic";
    return (
      "<div class=noPrint>" +
      ctx.cmd(
        ...["English", "Arabic"].map((l) =>
          ctx.act(
            l,
            () => {
              ctx.language = l;
              ctx.render();
            },
            l === ctx.language ? "primary" : "",
          ),
        ),
        draft ? "" : ctx.act("Print / Save PDF", () => window.print()),
        ctx.page === 45
          ? ctx.act("Download copy", () =>
              ctx.download(
                "Offer-" +
                  ctx.c.id +
                  "-v" +
                  (j + 1) +
                  "-" +
                  ctx.language +
                  ".html",
                "<!doctype html><meta charset=utf-8><title>FLUX offer</title><style>body{font:16px Arial;max-width:740px;margin:40px auto}article{display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid #ddd}</style>" +
                  ctx.documentView(doc, j, ar),
                "text/html",
              ),
            )
          : ctx.to(45, "Document centre"),
        !draft && j === i ? ctx.to(46, "Posting and delivery") : "",
      ) +
      (ctx.page === 45
        ? ctx.cmd(
            ...ctx.c.offers.map((t, n) =>
              ctx.act(
                "v" + (n + 1) + (n < i ? " · Superseded" : " · Latest"),
                () => {
                  ctx.docIndex = n;
                  ctx.render();
                },
                j === n ? "primary" : "",
              ),
            ),
          )
        : "") +
      (draft
        ? ctx.cmd(
            ctx.N("valid", "Validity · days", ctx.c.valid),
            ctx.primary("Issue bilingual offer", () => {
              ctx.check(
                ctx.holds(ctx.c) &&
                  (!ctx.c.loanUntil || ctx.c.loanUntil >= ctx.today()),
                "Renew reservation or settlement",
              );
              ctx.c.valid = ctx.amount("valid", 1, 30, true);
              doc.until = doc.created + ctx.c.valid * 86400000;
              ctx.c.offers.push(doc);
              delete ctx.c.draftOffer;
              ctx.docIndex = -1;
              ctx.advance(46, "Issued offer v" + (j + 1));
            }),
            ctx.to(37, "Revise terms"),
            ctx.to(33, "Change stock"),
          )
        : ctx.cmd(
            ctx.badge(doc.sent ? "Delivered" : doc.post ? "Posted" : "Issued"),
            ctx.to(40, "Response"),
            ctx.to(43),
          )) +
      "</div>" +
      ctx.documentView(doc, j, ar)
    );
  }
  if (ctx.page === 46) {
    if (!o || (ctx.c.stage !== 46 && !o.sent))
      return ctx.deny("Issue an offer first.", ctx.c.stage);
    if (!o.sent && o.until <= Date.now())
      return ctx.deny("Offer expired. Request a replacement hold.", 44);
    return ctx.card(
      "Offer " + ctx.offerId(ctx.c),
      ctx.row("English and Arabic", "Paired · version " + (i + 1)) +
        ctx.row("Posting", o.post ? o.ref : "Pending") +
        ctx.row(
          "Delivery",
          o.sent ? "Confirmed · " + (o.proof || "Demo") : "Pending",
        ) +
        ctx.cmd(ctx.to(45, "Preview both copies")) +
        (o.sent
          ? ctx.to(40, "Record response", "primary")
          : !o.post
            ? ctx.primary("Post document pair", () => {
                ctx.check(o.until > Date.now(), "Expired offer");
                o.post = true;
                o.ref = "POST-" + Date.now();
                ctx.done("Documents posted", 46, ctx.c);
              })
            : ctx.fields(
                ctx.S("mode", "Delivery channel", [
                  "In showroom",
                  "Email",
                  "SMS",
                ]),
                ctx.F("proof", "Simulated acknowledgement"),
              ) +
              ctx.primary("Confirm demo delivery", () => {
                o.proof = ctx.req("proof");
                o.channel = ctx.V("mode");
                o.sent = true;
                ctx.advance(40, "Delivery confirmed · " + o.channel);
              })),
    );
  }
  if (ctx.page === 40) {
    if (o && o.until <= Date.now() && ctx.c.stage === 40)
      return ctx.deny("Offer expired. Request a new hold.", 44);
    if (!o || !o.sent)
      return ctx.deny("Confirm document delivery first.", ctx.c.stage);
    return ctx.grid(
      ctx.card(
        "Offer " + ctx.offerId(ctx.c),
        ctx.priceLines(o) + ctx.to(45, "View documents"),
      ),
      ctx.c.decision
        ? ctx.card(
            ctx.c.decision,
            ctx.row("Reason or evidence", ctx.c.feedback) + ctx.to(ctx.c.stage),
          )
        : ctx.guard(40) ||
            ctx.card(
              "Customer response",
              ctx.fields(
                ctx.S("outcome", "Decision", ["Accept", "Reject", "Negotiate"]),
                ctx.N("ask", "Requested credit for negotiation", o.trade),
              ) +
                ctx.T("feedback", "Confirmation reference or reason") +
                ctx.primary("Record response", () => {
                  let t = ctx.V("outcome"),
                    message = ctx.req("feedback");
                  if (t === "Accept")
                    ctx.check(
                      o.until > Date.now() &&
                        ctx.holds(ctx.c) &&
                        (!ctx.c.loanUntil || ctx.c.loanUntil >= ctx.today()),
                      "Offer or hold expired. Use recovery.",
                    );
                  if (t === "Negotiate") ctx.amount("ask", 1);
                  ctx.yes("Record " + t + "?");
                  ctx.c.feedback = message;
                  o.response = t;
                  if (t === "Negotiate") {
                    ctx.c.counter = +ctx.V("ask");
                    delete ctx.c.hold;
                    ctx.advance(
                      32,
                      "Negotiation requested · " + ctx.money(ctx.c.counter),
                    );
                  } else {
                    ctx.c.decision = t === "Accept" ? "Accepted" : "Rejected";
                    if (t === "Reject") delete ctx.c.hold;
                    ctx.advance(t === "Accept" ? 41 : 43, ctx.c.decision);
                  }
                }),
            ),
    );
  }
  if (ctx.page === 41) {
    if (ctx.c.completed)
      return ctx.card(
        "Handover complete",
        ctx.row("Reference", ctx.c.completed) + ctx.to(42),
      );
    if (ctx.c.stage === 41 && ctx.c.hold?.until <= Date.now())
      return ctx.card(
        "Hold expired",
        ctx.primary("Renew demo hold", () => {
          ctx.check(ctx.available(ctx.c.car) > 0, "Stock unavailable");
          ctx.c.hold.until = Date.now() + 1800000;
          ctx.done("Stock rechecked", 41, ctx.c);
        }),
      );
    return (
      ctx.guard(41) ||
      ctx.card(
        "Exchange checklist",
        ctx.row("Vehicle", ctx.w.stock[o.car].model) +
          ctx.row("Approved trade-in", ctx.money(o.trade)) +
          ctx.fields(
            ctx.F("transfer", "Ownership transfer reference"),
            ctx.F("proof", "Delivery proof"),
          ) +
          ctx.cmd(
            ctx.C("release", "Settlement cleared"),
            ctx.C("keys", "Keys and vehicle delivered"),
          ) +
          ctx.primary("Complete exchange", () => {
            ctx.check(
              ctx.c.decision === "Accepted" &&
                ctx.on("release") &&
                ctx.on("keys") &&
                ctx.w.stock[o.car].qty > 0 &&
                ctx.c.hold?.until > Date.now(),
              "Verify acceptance, stock, hold and evidence",
            );
            let r = ctx.req("transfer"),
              proof = ctx.req("proof");
            ctx.yes("Complete and lock this exchange?");
            ctx.c.transfer = r;
            ctx.c.proof = proof;
            ctx.c.completed = "EX-" + ctx.c.id;
            ctx.w.stock[o.car].qty--;
            ctx.advance(42, "Exchange completed · " + ctx.c.completed);
          }),
      )
    );
  }
  if (!ctx.c.completed)
    return ctx.deny("Complete the exchange before resale.", ctx.c.stage);
  if (ctx.c.resale)
    return ctx.card(
      "Resale confirmed",
      ctx.row("Proceeds", ctx.money(ctx.c.resale.sale)) +
        ctx.row("Acquisition", ctx.money(ctx.c.approved)) +
        ctx.row("Other costs", ctx.money(ctx.c.resale.cost)) +
        ctx.row("Realized margin", ctx.money(ctx.c.resale.profit)) +
        ctx.cmd(ctx.to(49), ctx.to(43)),
    );
  let compute = () => {
    let sale = ctx.amount("sale", 1),
      cost = ctx.round(
        ctx.amount("repair") + ctx.amount("hold") + ctx.amount("sell"),
      );
    return {
      sale,
      cost,
      profit: ctx.round(sale - cost - ctx.c.approved),
    };
  };
  ctx.after.push(
    () =>
      (ctx.$("resale").oninput = () => {
        try {
          ctx.$("profit").textContent = ctx.money(compute().profit);
        } catch {
          ctx.$("profit").textContent = "Enter all amounts";
        }
      }),
  );
  return ctx.card(
    "Resale worksheet",
    ctx.row("Acquisition cost", ctx.money(ctx.c.approved)) +
      "<div id=resale>" +
      ctx.fields(
        ...["sale", "repair", "hold", "sell"].map((k, j) =>
          ctx.N(
            k,
            ["Sale proceeds", "Repairs", "Holding", "Selling costs"][j],
            ctx.c.pending?.[k] ?? "",
          ),
        ),
      ) +
      "</div>" +
      ctx.line("Estimated margin", "<span id=profit>Enter all amounts</span>") +
      ctx.cmd(
        ctx.act("Save costs", () => {
          ctx.c.pending = Object.fromEntries(
            ["sale", "repair", "hold", "sell"].map((k) => [k, ctx.V(k)]),
          );
          ctx.done("Cost draft saved", 42, ctx.c);
        }),
        ctx.primary("Confirm resale", () => {
          let r = compute();
          ctx.yes("Confirm realized margin " + ctx.money(r.profit) + "?");
          ctx.c.resale = r;
          ctx.done("Resale confirmed", 49, ctx.c);
        }),
      ),
  );
}
