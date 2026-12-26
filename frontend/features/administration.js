export function setup(ctx) {
  let o = ctx.root.orgs[ctx.tenant],
    m = ctx.w.staff[ctx.member],
    s = ctx.w.staff.map((x) => x.name),
    x = ctx.w.incidents.filter((i) => i.state !== "Resolved");
  switch (ctx.page) {
    case 2:
      ctx.after.push(() => {
        ctx.$("org").onchange = () => {
          ctx.$("branch").innerHTML = ctx.opt(
            ctx.root.orgs[+ctx.V("org")].branches.map((x) => x.branch),
            0,
          );
          ctx.$("branch").onchange();
        };
        ctx.$("branch").onchange = () => {
          ctx.$("brand").textContent =
            ctx.root.orgs[+ctx.V("org")].branches[+ctx.V("branch")].brand;
        };
      });
      return ctx.grid(
        ctx.card(
          "Choose your workspace",
          "<label>Dealership<select id=org>" +
            ctx.opt(
              ctx.root.orgs.map((y) => y.name),
              ctx.root.oi,
            ) +
            "</select></label><br><label>Branch<select id=branch>" +
            ctx.opt(
              ctx.org().branches.map((y) => y.branch),
              ctx.root.bi,
            ) +
            "</select></label>" +
            ctx.line(
              "Assigned brand",
              "<span id=brand>" + ctx.E(ctx.w.brand) + "</span>",
            ) +
            ctx.row("Demo role", ctx.roles[ctx.role]) +
            ctx.cmd(
              ctx.primary("Enter workspace →", () => {
                let a = +ctx.V("org"),
                  b = +ctx.V("branch"),
                  target = ctx.root.orgs[a];
                ctx.check(
                  target.status === "Active" && target.branches[b].active,
                  "Workspace inactive",
                );
                ctx.root.oi = a;
                ctx.root.bi = b;
                ctx.bind();
                ctx.done("Workspace selected", ctx.role === 11 ? 3 : 15);
              }),
            ),
        ),
        ctx.card(
          "Trade-in and upgrade",
          ctx.car("#91bde3") +
            ctx.note(
              "Choose a workspace to load its own customers, stock and application history. Use the role menu to rehearse approvals.",
            ),
        ),
      );
    case 3:
      return (
        ctx.metric(
          ["Services", "4"],
          [
            "Open incidents",
            ctx.to(48, String(x.length), "link"),
          ],
          [
            "Worker failures",
            ctx.w.attempts.length && !ctx.w.recovered ? 1 : 0,
          ],
          ["Last sample", ctx.today()],
        ) +
        ctx.card(
          "Service health",
          ctx.searchable(
            "Service|Status|Last check|Action",
            ["Identity", "Valuation", "Reports", "Delivery"].map((t) => [
              t,
              ctx.badge(
                x.some((e) => e.service === t) ? "Degraded" : "Healthy",
                x.some((e) => e.service === t) ? "amber" : "green",
              ),
              ctx.dateTime(),
              t === "Delivery"
                ? ctx.to(4, "Diagnostics", "link")
                : ctx.link("Inspect", () =>
                    ctx.modal(
                      t,
                      ctx.row(
                        "Status",
                        x.some((e) => e.service === t)
                          ? "Investigating"
                          : "Healthy",
                      ) +
                        ctx.row("Environment", "Local simulation") +
                        ctx.to(48, "Open incidents"),
                    ),
                  ),
            ]),
          ) + ctx.cmd(ctx.to(48), ctx.to(4)),
        )
      );
    case 4:
      return ctx.card(
        "Worker attempts",
        ctx.table(
          "Attempt|Reference|Checkpoint",
          ctx.w.attempts.map((t, i) => [i + 1, "JOB-812", ctx.E(t)]),
        ) +
          ctx.note(
            "Check the previous acknowledgement before requesting any recovery.",
          ) +
          ctx.cmd(
            ctx.primary(
              "Request reconciliation",
              () => {
                ctx.check(!ctx.w.escalated, "Already requested");
                ctx.w.escalated = true;
                ctx.w.tasks.push({
                  name: "Reconcile JOB-812",
                  target: 44,
                });
                ctx.done("Reconciliation requested", 47);
              },
              ctx.w.escalated || ctx.w.recovered || !ctx.w.attempts.length,
            ),
            ctx.to(48),
            ctx.to(44),
          ),
      );
    case 5:
      return (
        ctx.card(
          "Dealerships",
          ctx.searchable(
            "Code|Dealership|Status|Branches|Profile",
            ctx.root.orgs.map((t, i) => [
              t.code,
              ctx.E(t.name),
              ctx.badge(t.status),
              t.branches.length,
              ctx.link("Open", () => {
                ctx.tenant = i;
                ctx.go(6);
              }),
            ]),
          ),
        ) +
        ctx.card(
          "Register dealership",
          ctx.fields(
            ctx.F("orgName", "Dealership name"),
            ctx.F("bName", "First branch"),
          ) +
            ctx.primary("Create dealership", () => {
              let name = ctx.req("orgName");
              ctx.check(
                !ctx.root.orgs.some((a) => a.name === name),
                "Already registered",
              );
              ctx.tenant = ctx.root.orgs.length;
              ctx.root.orgs.push({
                name,
                code: "QA-" + (ctx.tenant + 1),
                status: "Active",
                branches: [ctx.empty(ctx.req("bName"))],
              });
              ctx.done("Dealership registered", 6);
            }),
        )
      );
    case 6:
      return ctx.grid(
        ctx.card(
          ctx.E(o.name),
          ctx.rowsOf([
            ["Tenant code", o.code],
            ["State", o.status],
            ["Branches", o.branches.length],
            [
              "Open work",
              o.branches.reduce(
                (a, b) => a + b.cases.filter((t) => !t.decision).length,
                0,
              ),
            ],
          ]) + ctx.cmd(ctx.to(5), ctx.to(2), ctx.to(7, "Subscription")),
        ),
        ctx.card(
          "Lifecycle review",
          o.change
            ? ctx.note(ctx.E(o.change.reason) + " · " + ctx.E(o.change.state)) +
                ctx.cmd(
                  ctx.primary("Confirm as platform operator", () => {
                    ctx.check(
                      ctx.role === 11 && ctx.role !== o.change.by,
                      "Use a different platform operator role",
                    );
                    ctx.check(
                      o.change.state !== "Suspended" ||
                        (ctx.tenant !== ctx.root.oi &&
                          !o.branches.some((b) =>
                            b.cases.some((t) => !t.decision),
                          )),
                      "Switch workspace and resolve active cases first",
                    );
                    o.status = o.change.state;
                    delete o.change;
                    ctx.done("Lifecycle decision recorded");
                  }),
                  ctx.act("Cancel proposal", () => {
                    delete o.change;
                    ctx.done("Proposal cancelled");
                  }),
                )
            : ctx.T("why", "Reason") +
                ctx.primary(
                  "Request " +
                    (o.status === "Active" ? "suspension" : "reactivation"),
                  () => {
                    ctx.check(
                      ctx.role !== 11,
                      "Use a tenant administrator for the request",
                    );
                    o.change = {
                      by: ctx.role,
                      state: o.status === "Active" ? "Suspended" : "Active",
                      reason: ctx.req("why"),
                    };
                    ctx.done("Proposal saved");
                  },
                ),
        ),
      );
    case 7:
      return (
        ctx.metric(
          ["Current plan", ctx.w.plan],
          ["Consumed", ctx.w.usage, "of 200 units"],
          ["Reserved", ctx.db.filter((x) => x.hold && !x.completed).length],
          ["Renewal", ctx.w.renew],
        ) +
        ctx.card(
          "Subscription",
          ctx.row("Branch", ctx.w.branch) +
            ctx.row("As of", ctx.dateTime()) +
            ctx.row("Remaining units", 200 - ctx.w.usage) +
            '<div class=track><div style="width:' +
            ctx.w.usage / 2 +
            '%"></div></div>' +
            ctx.cmd(
              ctx.primary("Extend 30 days", () => {
                ctx.yes("Simulate a 30-day extension without payment?");
                ctx.w.renew = new Date(Date.parse(ctx.w.renew) + 30 * 86400000)
                  .toISOString()
                  .slice(0, 10);
                ctx.done("Renewal recorded");
              }),
              ctx.to(8),
            ),
        )
      );
    case 8:
      return ctx.grid(
        ctx.card(
          "Invoice INV-824",
          ctx.rowsOf([
            ["Billed", "QAR 600"],
            ["Receipt", "QAR 550"],
            ["Credit note", ctx.w.invoice === "Matched" ? "QAR 50" : "QAR 0"],
            ["Balance", ctx.w.invoice === "Matched" ? "QAR 0" : "QAR 50"],
            ["Status", ctx.w.invoice],
          ]) + ctx.to(7),
        ),
        ctx.needRole(10) ||
          ctx.card(
            "Reconcile statement",
            ctx.T("proof", "Provider evidence reference") +
              ctx.cmd(
                ctx.primary(
                  "Match credit note",
                  () => {
                    ctx.w.proof = ctx.req("proof");
                    ctx.w.invoice = "Matched";
                    ctx.done("Credit matched without collection");
                  },
                  ctx.w.invoice === "Matched",
                ),
                ctx.act(
                  "Assign investigation",
                  () => {
                    ctx.w.invoice = "Investigating";
                    ctx.w.tasks.push({
                      name: "Check INV-824",
                      target: 8,
                    });
                    ctx.done("Assigned to billing", 47);
                  },
                  ctx.w.invoice !== "Disputed",
                ),
              ) +
              (ctx.w.proof ? ctx.row("Evidence", ctx.w.proof) : ""),
          ),
      );
    case 9:
      return (
        ctx.card(
          "Branches",
          ctx.searchable(
            "Branch|Time zone|Brand|Staff|Status|Manage",
            ctx.org().branches.map((b, i) => [
              ctx.E(b.branch),
              ctx.E(b.tz || "Asia/Qatar"),
              ctx.E(b.brand),
              b.staff.length,
              b.active ? "Active" : "Inactive",
              ctx.cmd(
                ctx.link("Rename", () => {
                  let t = prompt("New display name", b.branch);
                  if (t?.trim()) {
                    b.branch = t.trim();
                    ctx.done("Branch renamed");
                  }
                }),
                ctx.link(b.active ? "Deactivate" : "Activate", () => {
                  ctx.check(
                    !b.active ||
                      (i !== ctx.root.bi &&
                        !b.cases.some((t) => !t.decision) &&
                        !b.staff.some((p) => p.state === "Active")),
                    "Switch workspace and reassign active staff and cases first",
                  );
                  b.active = !b.active;
                  ctx.done("Branch status updated");
                }),
              ),
            ]),
          ),
        ) +
        ctx.card(
          "Add branch",
          ctx.fields(
            ctx.F("branchAdd", "Branch name"),
            ctx.S("branchTz", "Time zone", ["Asia/Qatar", "Asia/Dubai", "Asia/Riyadh"], "Asia/Qatar"),
            ctx.S("branchBrand", "Brand", ["Škoda", "Volkswagen", "Audi"], "Škoda"),
          ) +
            ctx.cmd(
              ctx.primary("Save branch", () => {
                let t = ctx.req("branchAdd").trim(),
                  tz = ctx.V("branchTz"),
                  br = ctx.V("branchBrand");
                ctx.check(
                  !ctx.org().branches.some(
                    (b) => b.branch.trim().toLowerCase() === t.toLowerCase(),
                  ),
                  "Branch exists",
                );
                ctx.org().branches.push(ctx.empty(t, tz, br));
                ctx.done("Branch created");
              }),
              ctx.to(2),
              ctx.to(10),
            ),
        )
      );
    case 10:
      return ctx.card(
        "Assign brand · " + ctx.E(ctx.w.branch),
        ctx.fields(
          ctx.S("br", "Brand", ["Škoda", "Volkswagen", "Audi"], ctx.w.brand),
          ctx.S("recipient", "Recipient", s),
          ctx.F("from", "Start", ctx.today(), "date"),
          ctx.F("until", "Through", ctx.days(365), "date"),
        ) +
          ctx.note(
            "Current branch brand: " +
              ctx.E(ctx.w.brand) +
              " · " +
              ctx.w.campaigns.length +
              " campaign versions. Existing cases keep their recorded terms.",
          ) +
          ctx.primary("Confirm assignment", () => {
            let b = ctx.V("br");
            ctx.check(
              b === ctx.w.brand,
              "Selected brand is outside this branch's allowed brand (" +
                ctx.w.brand +
                ")",
            );
            ctx.check(
              ctx.req("until") >= ctx.today() && ctx.req("from") <= ctx.today(),
              "Select a window including today",
            );
            ctx.w.grants.push({
              member: ctx.V("recipient"),
              brand: b,
              until: ctx.V("until"),
            });
            ctx.done("Brand assigned");
          }) +
          ctx.table(
            "Recipient|Brand|Through",
            ctx.w.grants.map((g) => [
              ctx.E(g.member),
              ctx.E(g.brand),
              ctx.E(g.until),
            ]),
          ) +
          ctx.to(11),
      );
    case 11:
      return (
        ctx.card(
          "Staff",
          ctx.searchable(
            "Name|Role|Status|Sessions|Manage",
            ctx.w.staff.map((p, i) => [
              ctx.E(p.name),
              ctx.E(p.role),
              p.state,
              p.sessions.length,
              ctx.link("Open membership", () => {
                ctx.member = i;
                ctx.go(12);
              }),
            ]),
          ),
        ) +
        ctx.card(
          "Invite staff",
          ctx.fields(
            ctx.F("sn", "Display name"),
            ctx.F("se", "Demo email"),
            ctx.S("sr", "Role", ctx.roles),
          ) +
            ctx.primary("Create local invitation", () => {
              let mail = ctx.req("se").toLowerCase();
              ctx.check(
                /^\S+@\S+\.\S+$/.test(mail) &&
                  !ctx.w.staff.some((t) => t.email === mail),
                "Check email or duplicate",
              );
              ctx.member = ctx.w.staff.length;
              ctx.w.staff.push({
                name: ctx.req("sn"),
                email: mail,
                role: ctx.V("sr"),
                state: "Pending",
                sessions: [],
              });
              ctx.done("Invitation simulated", 12);
            }),
        )
      );
    case 12:
      return ctx.card(
        "Membership · " + ctx.E(m.name),
        ctx.row("Role", m.role) +
          ctx.row("Status", m.state) +
          ctx.row("Branch", ctx.w.branch) +
          ctx.table(
            "Device|Session",
            m.sessions.map((t, i) => [
              t,
              ctx.link("Terminate", () => {
                let why = ctx.req("why");
                ctx.yes("End " + t + "?");
                m.sessions.splice(i, 1);
                ctx.done("Session ended · " + why);
              }),
            ]),
          ) +
          ctx.T("why", "Reason for termination") +
          ctx.cmd(
            ctx.act(
              m.state === "Active"
                ? "Suspend membership"
                : "Activate membership",
              () => {
                if (m.state === "Active") {
                  ctx.req("why");
                  m.state = "Suspended";
                  m.sessions = [];
                } else m.state = "Active";
                ctx.done("Membership " + m.state);
              },
            ),
            ctx.to(11),
            ctx.to(13),
          ),
      );
    case 13:
      return ctx.card(
        "Role permissions",
        ctx.fields(
          ctx.S("pr", "Role", ctx.roles),
          ctx.S("resource", "Module", [
            "Pricing",
            "Approval",
            "Inventory",
            "Customer",
            "Reports",
          ]),
          ctx.S("level", "Permission", ["Read", "Edit", "Approve"]),
          ctx.F("why", "Justification"),
        ) +
          ctx.cmd(
            ctx.primary("Submit change", () => {
              ctx.check(
                !(ctx.V("pr") === ctx.roles[0] && ctx.V("level") === "Approve"),
                "Sales cannot approve its own work",
              );
              ctx.w.roles.push({
                name: ctx.V("pr"),
                module: ctx.V("resource"),
                level: ctx.V("level"),
                why: ctx.req("why"),
                by: ctx.role,
                state: "Pending",
              });
              ctx.done("Permission change requested");
            }),
            ctx.to(14),
          ) +
          ctx.table(
            "Role|Module|Permission|Reason|Status",
            ctx.w.roles.map((p) => [
              p.name,
              p.module,
              p.level,
              ctx.E(p.why),
              p.state === "Pending"
                ? ctx.link("Approve", () => {
                    ctx.check(
                      ctx.role !== p.by && ctx.role === 7,
                      "An independent tenant administrator must approve",
                    );
                    p.state = "Approved";
                    ctx.done("Role proposal approved");
                  })
                : p.state,
            ]),
          ) +
          ctx.note(
            "Role proposals are demo records. They do not grant real access.",
          ),
      );
    case 14:
      return ctx.card(
        "Credit authority",
        ctx.row("Scope", ctx.w.branch + " · " + ctx.w.brand) +
          ctx.row("Current ceiling", ctx.money(ctx.w.limit)) +
          ctx.row("Expires", ctx.w.limitEnd || "No expiry in sample") +
          (ctx.w.pendingLimit
            ? ctx.note(
                ctx.E(ctx.w.pendingLimit.person) +
                  " · " +
                  ctx.money(ctx.w.pendingLimit.value) +
                  " through " +
                  ctx.w.pendingLimit.end,
              ) +
              ctx.cmd(
                ctx.primary("Approve authority", () => {
                  ctx.check(
                    ctx.role === 7 && ctx.role !== ctx.w.pendingLimit.by,
                    "Use an independent tenant administrator",
                  );
                  ctx.w.limit = ctx.w.pendingLimit.value;
                  ctx.w.limitEnd = ctx.w.pendingLimit.end;
                  ctx.w.limitOwner = ctx.w.pendingLimit.person;
                  delete ctx.w.pendingLimit;
                  ctx.done("Authority approved");
                }),
                ctx.act("Cancel", () => {
                  delete ctx.w.pendingLimit;
                  ctx.done("Proposal cancelled");
                }),
              )
            : ctx.fields(
                ctx.S("mgr", "Member", s, s[1]),
                ctx.N("cap", "QAR ceiling", ctx.w.limit),
                ctx.F("end", "Expiry", ctx.days(90), "date"),
              ) +
              ctx.primary("Submit authority", () => {
                ctx.check(
                  ctx.req("end") >= ctx.today() && ctx.role !== 7,
                  "Use a future expiry and a separate requester role",
                );
                ctx.w.pendingLimit = {
                  value: ctx.amount("cap"),
                  person: ctx.V("mgr"),
                  end: ctx.V("end"),
                  by: ctx.role,
                };
                ctx.done("Authority submitted");
              })) +
          ctx.cmd(ctx.to(31), ctx.to(13)),
      );
  }
}
