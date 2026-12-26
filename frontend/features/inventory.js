export function vehicles(ctx) {
  if (!ctx.c.approved || ctx.c.decision || ctx.c.stage < 33 || ctx.c.stage > 39)
    return ctx.deny(
      "A current approved valuation is required. Select a ready case or resume the current one.",
      ctx.c.stage,
    );
  if (ctx.page <= 36) {
    let shortlist = ctx.c.short || [],
      a = ctx.w.stock
        .map((z, i) => ({
          z,
          i,
        }))
        .filter(
          ({ i }) =>
            ctx.page === 33 ||
            (ctx.page === 34 && ctx.unit === i) ||
            (ctx.page >= 35 && shortlist.includes(i)),
        );
    let items = a
      .map(({ z, i }) =>
        ctx.card(
          ctx.E(z.model),
          ctx.badge(
            ctx.available(i) + " available",
            ctx.available(i) > 0 ? "green" : "red",
          ) +
            ctx.car(z.color, i) +
            ctx.row("Stock", z.code) +
            ctx.row("Specification", z.desc) +
            ctx.row("Verified price at", z.verifiedAt || ctx.today() + " 09:00 AST") +
            ctx.row("Last confirmation", z.confirmedAt || ctx.dateTime()) +
            (ctx.page === 36
              ? ctx.priceLines(ctx.quote(i))
              : ctx.row("Price", ctx.money(z.price)) +
                ctx.row("Estimated difference", ctx.money(ctx.quote(i).diff))) +
            ctx.cmd(
              ctx.page === 34
                ? ctx.primary("Confirm 30-minute hold", () => {
                    ctx.check(ctx.available(i) > 0, "No available units");
                    ctx.c.car = i;
                    ctx.c.discount = ctx.quote(i).discount;
                    ctx.c.hold = {
                      unit: i,
                      until: Date.now() + 1800000,
                      ref: "R-" + Date.now(),
                    };
                    delete ctx.c.plan;
                    ctx.advance(37, "Hold confirmed · " + z.code);
                  })
                : ctx.primary(
                    "Reserve",
                    () => {
                      ctx.unit = i;
                      ctx.go(34);
                    },
                    ctx.available(i) <= 0,
                  ),
              ctx.page !== 34
                ? ctx.act(
                    shortlist.includes(i) ? "Remove" : "Shortlist",
                    () => {
                      ctx.c.short = shortlist.includes(i)
                        ? shortlist.filter((j) => j !== i)
                        : [...shortlist, i];
                      ctx.done("Shortlist updated", ctx.page, ctx.c);
                    },
                  )
                : "",
            ),
        ),
      )
      .join("");
    ctx.after.push(() => {
      if (ctx.$("maxPrice")) {
        let filter = () => {
          document.querySelectorAll("#stockGrid .card").forEach((el, j) => {
            el.hidden =
              !!(ctx.V("maxPrice") && a[j].z.price > +ctx.V("maxPrice")) ||
              !a[j].z.model
                .toLowerCase()
                .includes(ctx.V("findModel").toLowerCase());
          });
        };
        ctx.$("maxPrice").oninput = ctx.$("findModel").oninput = filter;
      }
    });
    return (
      ctx.cmd(
        ctx.to(33),
        ctx.to(35, "Shortlist (" + shortlist.length + ")"),
        ctx.to(36, "Compare options"),
        ctx.holds(ctx.c) ? ctx.to(37, "Use current hold →", "primary") : "",
      ) +
      (ctx.holds(ctx.c)
        ? ctx.note(
            "Reserved " +
              ctx.E(ctx.w.stock[ctx.c.hold.unit].model) +
              " until " +
              ctx.time(ctx.c.hold.until) +
              " AST. A new reservation replaces it. ",
          ) +
          ctx.act("Release hold", () => {
            delete ctx.c.hold;
            ctx.advance(33, "Reservation released");
          })
        : "") +
      (ctx.page === 34
        ? ctx.note("The selected stock is held for this case only.")
        : ctx.cmd(
            ctx.F("findModel", "Model"),
            ctx.N("maxPrice", "Maximum price · QAR", ""),
          )) +
      "<div class=trio id=stockGrid>" +
      items +
      "</div>" +
      (!items ? ctx.note("Add a replacement from available stock first.") : "")
    );
  }
  if (!ctx.holds(ctx.c))
    return ctx.deny("Renew the stock hold before continuing.", 33);
  let q = ctx.quote(),
    until = ctx.row("Hold expires · Qatar", ctx.time(ctx.c.hold.until));
  if (ctx.page === 37) {
    let update = () => {
      let raw = ctx.V("payoff");
      if (raw === "") {
        ctx.$("equity").innerHTML =
          ctx.row("Net equity", "Pending payoff entry") +
          ctx.row("Negative equity", "—") +
          ctx.row("Upgrade difference", ctx.money(q.diff - q.payoff));
        return;
      }
      let v = +raw,
        shortfall = Math.max(0, v - ctx.c.approved);
      ctx.$("equity").innerHTML =
        ctx.row("Net equity", ctx.money(ctx.c.approved - v)) +
        ctx.row("Negative equity", ctx.money(shortfall)) +
        ctx.row(
          "Upgrade difference",
          shortfall > 0
            ? ctx.money(q.diff - q.payoff) + " (shortfall held for finance review)"
            : ctx.money(q.diff - q.payoff + v),
        );
    };
    ctx.after.push(() => {
      ctx.$("payoff").oninput = update;
      update();
    });
    return ctx.grid(
      ctx.card(
        "Loan settlement",
        ctx.N("payoff", "Verified payoff · QAR", ctx.c.payoff ?? "") +
          ctx.F(
            "proof",
            "Payoff reference (if financed)",
            ctx.c.loanRef || "",
          ) +
          ctx.F(
            "valid",
            "Valid through",
            ctx.c.loanUntil || ctx.days(7),
            "date",
          ) +
          ctx.C("clear", "Payoff and any shortfall verified") +
          ctx.cmd(
            ctx.primary("Confirm settlement", () => {
              let v = ctx.amount("payoff");
              if (v > ctx.c.approved) {
                ctx.check(
                  ctx.role === 4,
                  "Finance officer review required for a loan shortfall",
                );
              }
              ctx.check(
                ctx.holds(ctx.c) &&
                  ctx.on("clear") &&
                  ctx.req("valid") >= ctx.today(),
                "Confirm loan details and validity",
              );
              let ref = v ? ctx.req("proof") : "No debt";
              Object.assign(ctx.c, {
                payoff: v,
                loanRef: ref,
                loanUntil: ctx.V("valid"),
              });
              ctx.advance(38, "Settlement verified");
            }),
          ),
      ),
      ctx.card(
        "Equity",
        until +
          ctx.row("Approved credit", ctx.money(ctx.c.approved)) +
          "<div id=equity></div>" +
          ctx.to(36, "Compare again"),
      ),
    );
  }
  if (ctx.c.stage !== 38) return ctx.guard(38);
  function schedule() {
    let due = Math.max(0, q.diff),
      deposit = ctx.amount("down", 0, due),
      fees = ctx.amount("fees"),
      months = ctx.amount("months", 0, 84, true),
      rate = ctx.amount("rate", 0, 100),
      principal = ctx.round(due - deposit),
      interest = months
        ? ctx.round((((principal * rate) / 100) * months) / 12)
        : 0,
      total = ctx.round(principal + interest + fees),
      each = months ? Math.round((total * 100) / months) / 100 : total;
    return {
      deposit,
      fees,
      months,
      rate,
      principal,
      interest,
      total,
      each,
      final: ctx.round(total - each * Math.max(0, months - 1)),
    };
  }
  function previewPlan() {
    try {
      let z = schedule();
      ctx.$("plan").innerHTML =
        ctx.row("Principal", ctx.money(z.principal)) +
        ctx.row("Flat interest", ctx.money(z.interest)) +
        ctx.row("Balance after deposit", ctx.money(z.total)) +
        ctx.row(
          z.months ? "Monthly payment" : "Cash payment",
          ctx.money(z.each),
        ) +
        (z.months
          ? "<details><summary>Repayment schedule</summary>" +
            ctx.table(
              "Month|Amount",
              Array.from(
                {
                  length: z.months,
                },
                (_, j) => [
                  j + 1,
                  ctx.money(j === z.months - 1 ? z.final : z.each),
                ],
              ),
            ) +
            "</details>"
          : "");
    } catch (e) {
      ctx.$("plan").textContent = e.message;
    }
  }
  ctx.after.push(() => {
    ctx.$("terms").oninput = previewPlan;
    previewPlan();
  });
  return ctx.grid(
    ctx.card(
      "Illustrative terms",
      "<div id=terms>" +
        ctx.fields(
          ctx.N("down", "Deposit · QAR"),
          ctx.N("fees", "Charges · QAR"),
          ctx.N("months", "Months · 0 for cash"),
          ctx.N("rate", "Annual flat rate %"),
        ) +
        "</div>" +
        ctx.note(
          "Flat-rate illustration only. Charges are added after interest. A negative difference is a surplus for review.",
        ) +
        ctx.cmd(
          ctx.to(37, "Edit settlement"),
          ctx.primary("Prepare offer", () => {
            ctx.c.plan = schedule();
            ctx.advance(39, "Terms calculated");
          }),
        ),
    ),
    ctx.card("Payment breakdown", ctx.priceLines(q) + "<div id=plan></div>"),
  );
}
