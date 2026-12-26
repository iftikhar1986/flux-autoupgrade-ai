import { startRegistration } from "./registration";
export function reports(ctx) {
  let f = ctx.w.report || {
      days: "All",
      owner: "All",
      campaign: "All",
    },
    a = ctx.db.filter(
      (x) =>
        (f.days === "All" ||
          Date.now() - x.stamp <= Number(f.days) * 86400000) &&
        (f.owner === "All" || x.owner === f.owner) &&
        (f.campaign === "All" || x.campaign === f.campaign),
    ),
    final = a.filter((x) => x.completed).length,
    accepted = a.filter((x) => x.decision === "Accepted").length,
    issued = a.filter((x) => x.offers.length).length,
    rate = (n, d) => (d ? ((n / d) * 100).toFixed(1) + "%" : "—"),
    active = a.filter((x) => !x.decision),
    review = active.filter((x) => x.stage === 32),
    rejected = a.filter((x) => x.decision === "Rejected").length;
  let filtersPanel = ctx.cmd(
    ctx.S("period", "Days", ["All", "7", "30", "90"], f.days),
    ctx.S(
      "owner",
      "Owner",
      ["All", ...new Set(ctx.db.map((z) => z.owner))],
      f.owner,
    ),
    ctx.S(
      "campaign",
      "Campaign",
      ["All", ...new Set(ctx.db.map((z) => z.campaign))],
      f.campaign,
    ),
    ctx.primary("Apply filters", () => {
      ctx.w.report = {
        days: ctx.V("period"),
        owner: ctx.V("owner"),
        campaign: ctx.V("campaign"),
      };
      ctx.save();
      ctx.render();
    }),
    ctx.act("Clear", () => {
      delete ctx.w.report;
      ctx.save();
      ctx.render();
    }),
  );
  let kpis = ctx.metric(
    ["Applications", a.length, active.length + " open"],
    ["Awaiting approval", review.length, "Manager review"],
    ["Offers issued", issued, "Unique cases"],
    ["Acceptance rate", rate(accepted, issued), accepted + " accepted"],
  );
  let heads = "Application|Customer|Vehicle|Owner|Stage|Next role|Credit|Action";
  if (ctx.page === 50)
    return ctx.card(
      "Export history",
      ctx.searchable(
        "Snapshot|Cutoff|Rows|Status|Action",
        ctx.w.exports.map((x, i) => [
          x.ref,
          ctx.time(x.at),
          x.rows.length - 1,
          x.state,
          x.state === "Queued"
            ? ctx.link("Complete demo job", () => {
                x.state = "Ready";
                ctx.done("Export ready");
              })
            : Date.now() > x.at + 86400000
              ? "Expired"
              : ctx.link("Download CSV", () => {
                  ctx.check(Date.now() < x.at + 86400000, "Expired");
                  ctx.download(
                    x.ref + ".csv",
                    x.rows
                      .map((r) =>
                        r
                          .map(
                            (v) => '"' + String(v).replaceAll('"', '""') + '"',
                          )
                          .join(","),
                      )
                      .join("\r\n"),
                    "text/csv",
                  );
                  x.downloads = (x.downloads || 0) + 1;
                  ctx.done("Downloaded " + x.ref);
                }) +
                " · " +
                (x.downloads || 0) +
                " downloads",
        ]),
      ) + ctx.to(49, "Create a report"),
    );
  if (ctx.page === 31)
    return ctx.card(
      "Manager queue · " + ctx.E(ctx.w.branch),
      ctx.row("Authority", ctx.money(ctx.w.limit)) +
        ctx.searchable(
          "Case|Proposer|Proposed|Requested|Authority|Review",
          ctx.db
            .filter((x) => x.stage === 32)
            .map((x) => [
              ctx.id(x),
              ctx.E(x.proposedBy || x.owner),
              ctx.money(ctx.calc(x)),
              ctx.money(x.counter || ctx.calc(x)),
              (x.counter || ctx.calc(x)) > ctx.w.limit
                ? "Above limit"
                : "Within limit",
              ctx.link("Review", () => ctx.chooseCase(ctx.db.indexOf(x), 32)),
            ]),
        ) +
        ctx.cmd(ctx.to(14), ctx.to(23)),
    );
  if (ctx.page === 23) {
    let stages = ["All", ...new Set(ctx.db.map(ctx.state))];
    return ctx.card(
      "Trade-in applications",
      ctx.cmd(
        ctx.S("stage", "Stage", stages, ctx.caseFilter || "All"),
        ctx.primary("Filter", () => {
          ctx.caseFilter = ctx.V("stage");
          ctx.render();
        }),
        ctx.to(24, "Open application form"),
        ctx.act("Start registration", startRegistration(ctx)),
      ) +
        ctx.searchable(
          heads,
          ctx.casesTable(
            ctx.db.filter(
              (x) =>
                !ctx.caseFilter ||
                ctx.caseFilter === "All" ||
                ctx.state(x) === ctx.caseFilter,
            ),
          ),
          "queue",
          "Case, owner or model",
        ),
    );
  }
  if (ctx.page === 16 || ctx.page === 49)
    return (
      ctx.card(
        "Reporting scope",
        filtersPanel + ctx.row("Cutoff", ctx.dateTime()),
      ) +
      kpis +
      ctx.grid(
        ctx.card(
          "Conversion",
          ctx.row("Finalized exchanges", final) +
            ctx.row(
              "Finalized ÷ eligible",
              rate(final, a.filter((x) => x.stage !== 24).length),
            ) +
            ctx.row("Drafts excluded", a.filter((x) => x.stage === 24).length) +
            ctx.row("Offer to acceptance", rate(accepted, issued)),
        ),
        ctx.card(
          "Operating performance",
          ctx.row(
            "Resale margin",
            ctx.money(a.reduce((s, x) => s + (x.resale?.profit || 0), 0)),
          ) +
            ctx.row("Lost offers", rejected) +
            ctx.row(
              "Time to first offer",
              (() => {
                let b = a.filter((x) => x.offers[0]?.created >= x.stamp);
                return b.length
                  ? (
                      b.reduce((t, x) => t + x.offers[0].created - x.stamp, 0) /
                      b.length /
                      36e5
                    ).toFixed(1) +
                      " h · " +
                      b.length +
                      " cases"
                  : "No timestamps";
              })(),
            ) +
            ctx.cmd(
              ctx.page === 16
                ? ctx.to(49, "Management report", "primary")
                : ctx.primary("Queue CSV export", () => {
                    ctx.w.exports.unshift({
                      ref: "REP-" + (ctx.w.exports.length + 1),
                      at: Date.now(),
                      state: "Queued",
                      rows: [
                        ["Case", "Stage", "Credit QAR", "Resale margin QAR"],
                        ...a.map((x) => [
                          ctx.id(x),
                          ctx.state(x),
                          x.approved ?? "",
                          x.resale?.profit ?? "",
                        ]),
                      ],
                    });
                    ctx.done("Report snapshot queued", 50);
                  }),
              ctx.to(50),
            ),
        ),
      ) +
      ctx.card("Included cases", ctx.searchable(heads, ctx.casesTable(a)))
    );
  let bars = [
    "Intake and inspection",
    "Valuation and approval",
    "Upgrade and finance",
    "Offer and response",
  ]
    .map((l, i) => {
      let arr = active.filter(
        (x) =>
          (x.stage < 29 ? 0 : x.stage < 33 ? 1 : x.stage < 39 ? 2 : 3) === i,
      );
      return (
        '<div class="row spread">' +
        ctx.link(l, () => ctx.modal(l, ctx.table(heads, ctx.casesTable(arr)))) +
        "<b>" +
        arr.length +
        '</b></div><div class=track><div style="background:' +
        ["#0078d4", "#009e94", "#7955c8", "#5586aa"][i] +
        ";width:" +
        (arr.length * 100) / Math.max(active.length, 1) +
        '%"></div></div>'
      );
    })
    .join("");
  let d = issued || 1;
  return (
    "<details><summary>Filter overview · " +
    ctx.E([f.owner, f.campaign, f.days].join(" / ")) +
    "</summary>" +
    filtersPanel +
    "</details><br>" +
    kpis +
    "<div class=dash>" +
    ctx.card("Open applications by stage", bars) +
    ctx.card(
      "Offer outcomes",
      '<div class=graph><div class=ring style="background:conic-gradient(#0078d4 0 ' +
        (accepted * 100) / d +
        "%,#7955c8 0 " +
        ((accepted + rejected) * 100) / d +
        '%,#b8dcec 0)"><div>' +
        issued +
        "</div></div><div class=legend>" +
        ["Accepted", "Rejected", "Open"]
          .map((k, i) =>
            ctx.line(
              '<span class=dot style="background:' +
                ["#0078d4", "#7955c8", "#b8dcec"][i] +
                '"></span>' +
                k,
              [accepted, rejected, issued - accepted - rejected][i],
            ),
          )
          .join("") +
        "</div></div>",
    ) +
    ctx.card(
      "Quick actions",
      [
        [17, 3],
        [25, 5],
        [31, 7],
        [33, 8],
        [49, 2],
      ]
        .map(([n, i]) =>
          ctx.act(ctx.icon(i) + ctx.titles[n], () => ctx.navigate(n)),
        )
        .join(""),
      "tiles",
    ) +
    "</div>" +
    ctx.card(
      "Applications",
      ctx.cmd(
        ...["Recent", "Open", "Closed"].map((t, i) =>
          ctx.act(t, () => {
            ctx.$("recent").innerHTML = ctx.table(
              heads,
              ctx.casesTable(
                [a, active, a.filter((x) => x.decision)][i].slice(0, 8),
              ),
            );
          }),
        ),
        ctx.to(23, "View all →", "link"),
      ) +
        "<div id=recent>" +
        ctx.table(heads, ctx.casesTable(a.slice(0, 6))) +
        "</div>",
    )
  );
}
