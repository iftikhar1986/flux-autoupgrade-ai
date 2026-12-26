export function operations(ctx) {
  if (ctx.page === 47) {
    let tasks = [
      ...ctx.w.tasks,
      ...ctx.db
        .filter(
          (x) => !x.completed && !x.resale && (!x.decision || x.stage === 41),
        )
        .map((x) => ({
          name: ctx.id(x) + " · " + ctx.titles[x.stage],
          target: x.stage,
          index: ctx.db.indexOf(x),
        })),
      ...ctx.w.incidents
        .filter((x) => x.state !== "Resolved")
        .map((x) => ({
          name: x.name,
          target: 48,
        })),
    ];
    return ctx.card(
      "My work",
      ctx.cmd(
        ctx.primary("Mark all read", () => {
          ctx.w.read = tasks.map((t) => t.name);
          ctx.done("Inbox marked read");
        }),
        ctx.to(48),
      ) +
        ctx.searchable(
          "Task|Destination|Status|Action",
          tasks.map((t) => [
            ctx.E(t.name),
            ctx.titles[t.target],
            ctx.w.read.includes(t.name) ? "Read" : "Unread",
            ctx.cmd(
              ctx.link("Open", () => {
                ctx.w.read.push(t.name);
                ctx.save();
                t.index == null
                  ? ctx.go(t.target)
                  : ctx.chooseCase(t.index, t.target);
              }),
              ctx.link(
                ctx.w.read.includes(t.name) ? "Mark unread" : "Mark read",
                () => {
                  ctx.w.read = ctx.w.read.includes(t.name)
                    ? ctx.w.read.filter((x) => x !== t.name)
                    : [...ctx.w.read, t.name];
                  ctx.save();
                  ctx.render();
                },
              ),
            ),
          ]),
        ),
    );
  }
  if (ctx.page === 48)
    return (
      ctx.card(
        "Operational alerts",
        ctx.searchable(
          "Alert|Service|Severity|Owner|State|Action",
          ctx.w.incidents.map((x, i) => [
            ctx.E(x.name),
            x.service,
            x.severity,
            ctx.E(x.owner),
            ctx.badge(x.state),
            ctx.link("Review", () =>
              ctx.modal(
                x.name,
                ctx.row("Reference", x.ref) +
                  ctx.row("First seen", x.time) +
                  ctx.row("Evidence", x.proof || "None") +
                  ctx.F("assign", "Assigned to", x.owner) +
                  ctx.T("evidence", "Corrective evidence") +
                  ctx.cmd(
                    ctx.primary(
                      x.state === "Open"
                        ? "Acknowledge"
                        : x.state === "Resolved"
                          ? "Reopen"
                          : "Verify and resolve",
                      () => {
                        let owner = ctx.req("assign");
                        if (x.state === "Investigating")
                          x.proof = ctx.req("evidence");
                        x.owner = owner;
                        x.state =
                          x.state === "Open"
                            ? "Investigating"
                            : x.state === "Resolved"
                              ? "Open"
                              : "Resolved";
                        ctx.done(x.ref + " · " + x.state);
                      },
                    ),
                    ctx.to(4),
                  ),
              ),
            ),
          ]),
        ),
      ) +
      ctx.card(
        "New incident",
        ctx.fields(
          ctx.F("incident", "Short description"),
          ctx.S("sev", "Severity", ["High", "Medium", "Low"]),
          ctx.S("service", "Service", [
            "Delivery",
            "Identity",
            "Valuation",
            "Reports",
          ]),
        ) +
          ctx.primary("Log incident", () => {
            ctx.w.incidents.unshift({
              name: ctx.req("incident"),
              service: ctx.V("service"),
              severity: ctx.V("sev"),
              owner: "Operations",
              ref: "INC-" + Date.now(),
              state: "Open",
              time: ctx.dateTime(),
            });
            ctx.done("Incident logged");
          }),
      )
    );
  if (ctx.page === 51)
    return ctx.card(
      "Read-only activity log",
      ctx.note(
        "Scope: " +
          ctx.E(ctx.w.branch) +
          ". Only recorded changes are shown. Open a case reference to trace it.",
      ) +
        ctx.searchable(
          "Event|Qatar time|Actor|Screen|Activity|Before|After|Reason|Case",
          ctx.w.logs.map((t) => [
            t.ref,
            t.time,
            t.actor,
            t.ui,
            ctx.E(t.event),
            ctx.E(t.before || "—"),
            ctx.E(t.after || "—"),
            ctx.E(t.reason || "—"),
            t.case === "—"
              ? "—"
              : ctx.link(t.case, () =>
                  ctx.chooseCase(
                    ctx.db.findIndex((x) => ctx.id(x) === t.case),
                    43,
                  ),
                ),
          ]),
        ),
    );
  if (ctx.page === 52) {
    if (!ctx.w.people.length) return ctx.deny("Register a customer first.", 17);
    let a = ctx.w.people[ctx.curCustomer] || ctx.w.people[0];
    ctx.after.push(
      () =>
        (ctx.$("person").onchange = () => {
          ctx.curCustomer = ctx.$("person").selectedIndex;
          ctx.render();
        }),
    );
    return (
      ctx.S(
        "person",
        "Customer",
        ctx.personList(),
        ctx.personList()[ctx.curCustomer],
      ) +
      ctx.grid(
        ctx.card(
          "Marketing consent",
          ctx.row("Email", a.mail ? "Allowed" : "Suppressed") +
            ctx.row("SMS", a.sms ? "Allowed" : "Suppressed") +
            ctx.row("Recorded", a.effective || "Sample") +
            ctx.cmd(
              ctx.act(
                "Withdraw email",
                () => {
                  a.mail = false;
                  a.effective = ctx.dateTime();
                  ctx.done("Email withdrawn · C" + (ctx.curCustomer + 100));
                },
                "",
                !a.mail,
              ),
              ctx.act(
                "Withdraw SMS",
                () => {
                  a.sms = false;
                  a.effective = ctx.dateTime();
                  ctx.done("SMS withdrawn · C" + (ctx.curCustomer + 100));
                },
                "",
                !a.sms,
              ),
              ctx.act("Edit profile", () => {
                ctx.draftPerson = false;
                ctx.go(18);
              }),
            ),
        ),
        ctx.card(
          "Retention",
          ctx.row("Review date", a.due) +
            ctx.row("Hold", a.hold || "None") +
            (a.hold
              ? ""
              : ctx.needRole(9) ||
                ctx.T("reason", "Hold reason") +
                  ctx.primary("Place hold", () => {
                    a.hold = ctx.req("reason");
                    ctx.done("Retention hold added");
                  })),
        ),
      ) +
      ctx.card(
        "Disposal review",
        ctx.note("Simulated dates. No records are deleted.") +
          ctx.primary("Run dry review", () =>
            ctx.modal(
              "Review results",
              ctx.table(
                "Subject|Decision",
                ctx.w.people.map((x, i) => [
                  "C" + (i + 100),
                  x.hold
                    ? "Excluded · Hold"
                    : x.due && x.due <= ctx.today()
                      ? "Candidate for review"
                      : "Retain",
                ]),
              ),
            ),
          ),
      )
    );
  }
  if (ctx.page === 53) {
    let a = ctx.w.rules[0],
      date = ctx.days(1);
    return (
      ctx.grid(
        ctx.card(
          "Offer validity policy",
          ctx.row("Current duration", ctx.w.policy + " days") +
            ctx.row("Applies to", "New applications") +
            ctx.fields(
              ctx.N("length", "Proposed days", a?.value || 10),
              ctx.F("effective", "Effective from", a?.date || date, "date"),
            ) +
            ctx.T("why", "Reason") +
            ctx.cmd(
              ctx.primary("Save new draft", () => {
                let value = ctx.amount("length", 1, 30, true),
                  start = ctx.req("effective"),
                  reason = ctx.req("why");
                ctx.check(start > ctx.today(), "Choose a future date");
                ctx.w.rules.unshift({
                  value,
                  date: start,
                  reason,
                  by: ctx.role,
                  state: "Draft",
                });
                ctx.done("New policy draft saved");
              }),
            ),
        ),
        ctx.card(
          "Review and effective date",
          !a
            ? ctx.note("Save a proposed change first.")
            : ctx.row("Proposed", a.value + " days") +
                ctx.row("Date", a.date) +
                ctx.row("State", a.state) +
                ctx.row("Reason", a.reason) +
                ctx.cmd(
                  a.state === "Draft"
                    ? ctx.primary("Submit for review", () => {
                        a.state = "Pending";
                        ctx.done("Policy submitted");
                      })
                    : a.state === "Pending"
                      ? ctx.primary("Approve simulation", () => {
                          ctx.check(
                            ctx.role !== a.by,
                            "Choose a different reviewer role",
                          );
                          a.state = "Approved";
                          ctx.done("Policy approved in demo");
                        })
                      : ctx.act(
                          "Simulate effective date",
                          () => {
                            ctx.w.policy = a.value;
                            a.state = "Simulated active";
                            ctx.done("Updated demo defaults for new cases");
                          },
                          "",
                          a.state === "Simulated active",
                        ),
                ) +
                ctx.note(
                  "Existing offers keep their recorded expiry. No live publication.",
                ),
        ),
      ) +
      ctx.card(
        "Previous versions",
        ctx.table(
          "Version|Date|Duration|Decision",
          ctx.w.rules.map((x, i) => [
            ctx.w.rules.length - i,
            x.date,
            x.value,
            x.state,
          ]),
        ),
      )
    );
  }
  let a = ctx.w.templates[0] || {
    en: "Hello {{name}}, your trade-in offer is {{amount}}. Valid until {{expiry}}.",
    ar: "مرحباً {{name}}، قيمة عرض استبدال سيارتك {{amount}}. العرض ساري حتى {{expiry}}.",
    channel: "Email",
  };
  function template() {
    let data = {
        name: ctx.c?.name || "Sara",
        amount: ctx.money(ctx.c?.approved || 70000),
        expiry: ctx.days(ctx.w.policy),
      },
      valid = true;
    for (let k of ["en", "ar"]) {
      let text = ctx.V(k),
        plain = text.replace(/\{\{(name|amount|expiry)\}\}/g, "");
      let bad = Object.keys(data).filter(
        (t) => !text.includes("{{" + t + "}}"),
      );
      if (
        bad.length ||
        /[{}]/.test(plain) ||
        !(k === "ar" ? /[ء-ي]/ : /[a-z]/i).test(plain)
      )
        valid = false;
      ctx.$(k + "out").textContent = bad.length
        ? "Missing " + bad.join(", ")
        : text.replace(
            /\{\{(name|amount|expiry)\}\}/g,
            (_, v) => "\u2068" + data[v] + "\u2069",
          );
    }
    ctx.$("valid").textContent = valid
      ? "Both sets of placeholders match."
      : "Check both languages and placeholder syntax.";
    return valid;
  }
  ctx.after.push(() => {
    ctx.$("editor").oninput = template;
    template();
  });
  return (
    ctx.card(
      "Upgrade offer · Operational",
      "<div id=editor>" +
        ctx.fields(
          ctx.S("channel", "Channel", ["Email", "SMS"], a.channel),
          ctx.F("start", "Effective from", a.from || ctx.today(), "date"),
          ctx.F("end", "Through", a.end || ctx.days(30), "date"),
          ctx.S("format", "Time zone", ["Asia/Qatar"]),
        ) +
        ctx.grid(
          ctx.T("en", "English", a.en) + "<output id=enout></output>",
          "<div dir=rtl lang=ar>" +
            ctx.T("ar", "العربية", a.ar) +
            "<output id=arout></output></div>",
        ) +
        "</div><p class=note id=valid></p>" +
        ctx.cmd(
          ...["Save draft", "Request review"].map((t, i) =>
            ctx.act(
              t,
              () => {
                if (i) ctx.check(template(), "Resolve both translations");
                let from = ctx.req("start"),
                  end = ctx.req("end");
                ctx.check(from <= end, "Check dates");
                ctx.w.templates.unshift({
                  en: ctx.V("en"),
                  ar: ctx.V("ar"),
                  channel: ctx.V("channel"),
                  from,
                  end,
                  state: i ? "Pending" : "Draft",
                  by: ctx.role,
                });
                ctx.done("Template saved · " + t);
              },
              i ? "primary" : "",
            ),
          ),
        ),
    ) +
    ctx.card(
      "Template history",
      ctx.table(
        "Revision|Channel|Window|State|Copy",
        ctx.w.templates.map((t, i) => [
          ctx.w.templates.length - i,
          t.channel,
          t.from + " – " + t.end,
          t.state,
          ctx.link("Preview", () =>
            ctx.modal(
              "Version " + (ctx.w.templates.length - i),
              "<p>" +
                ctx.E(t.en) +
                "</p><p dir=rtl>" +
                ctx.E(t.ar) +
                "</p>" +
                (t.state === "Pending"
                  ? ctx.cmd(
                      ctx.primary("Approve demo pair", () => {
                        ctx.check(
                          ctx.role !== t.by,
                          "Use an independent reviewer role",
                        );
                        t.state = "Approved";
                        ctx.done("Template review approved");
                      }),
                      ctx.act("Return", () => {
                        t.state = "Returned";
                        ctx.done("Template returned");
                      }),
                    )
                  : ""),
            ),
          ),
        ]),
      ),
    )
  );
}
