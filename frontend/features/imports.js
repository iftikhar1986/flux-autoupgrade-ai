export function imports(ctx) {
  if (ctx.page === 55) {
    const validate = () => {
      ctx.loaded = null;
      try {
        ctx.loaded = ctx.analyze(ctx.upload, ctx.mapV);
        ctx.$("result").innerHTML =
          ctx.note(
            ctx.loaded.items.length +
              " rows · 0 applied · Columns " +
              ctx.loaded.order.map((v) => v + 1).join(", "),
          ) +
          ctx.table(
            "Record|Masked ID|Revision",
            ctx.loaded.items
              .slice(0, 12)
              .map((x) => [x.no, ctx.E(x.id), x.rev]),
          );
      } catch (e) {
        ctx.$("result").textContent = e.message;
      }
    };
    ctx.after.push(() => {
      ctx.$("csvText").removeAttribute("maxlength");
      ctx.$("csvText").oninput = () => {
        ctx.loaded = null;
        ctx.$("result").textContent = "Check corrected data before validation.";
      };
      ctx.$("mapping").onchange = () => {
        ctx.mapV = ctx.$("mapping").selectedIndex;
        ctx.upload = ctx.V("csvText");
        validate();
      };
      ctx.$("file").onchange = async (e) => {
        let f = e.target.files[0];
        ctx.loaded = null;
        ctx.upload = "";
        try {
          ctx.check(
            f && f.size <= 524288 && /\.csv$/i.test(f.name),
            "Choose a CSV under 512 KiB",
          );
          let s = new TextDecoder("utf-8", {
            fatal: true,
          }).decode(await f.arrayBuffer());
          if (e.target !== ctx.$("file") || e.target.files[0] !== f) return;
          ctx.upload = s;
          ctx.$("csvText").value = s;
          validate();
        } catch (err) {
          if (ctx.$("result")) ctx.$("result").textContent = err.message;
        }
      };
      if (ctx.upload) validate();
    });
    return (
      ctx.card(
        "Dealer stock · UTF-8 CSV",
        ctx.note(
          "Use fictional records only. Validation is local. No changes are applied on this screen.",
        ) +
          ctx.fields(
            '<label>CSV file<input type=file id=file accept=".csv"></label>',
            ctx.S(
              "mapping",
              "Approved profile",
              ["v1", "v2"],
              ctx.mapV ? "v2" : "v1",
            ),
          ) +
          ctx.cmd(
            ...[
              "Mixed example",
              "Clean example",
              "Header error",
              "Reordered v2",
            ].map((t, i) =>
              ctx.act(t, () => {
                ctx.mapV = i === 3 ? 1 : 0;
                ctx.upload = [
                  ctx.mixed,
                  ctx.sample,
                  ctx.sample.replace("price_qar", "cost"),
                  "vehicle,qar,rev,stock_ref\nOctavia,85000,3,ST-1007",
                ][i];
                ctx.render();
              }),
            ),
            ctx.act("Download sample CSV", () =>
              ctx.download("stock-demo.csv", ctx.sample, "text/csv"),
            ),
          ) +
          ctx.note(
            "v1: source_id, revision, model, price_qar · v2: stock_ref, rev, vehicle, qar",
          ) +
          "<details><summary>Review or correct CSV text</summary>" +
          ctx.T("csvText", "CSV source", ctx.upload) +
          ctx.act("Check corrected data", () => {
            ctx.upload = ctx.V("csvText");
            validate();
          }) +
          "</details><div id=result></div>" +
          ctx.cmd(
            ctx.primary("Validate and open batch", () => {
              ctx.check(ctx.role === 6, "Switch to Operations lead");
              ctx.check(ctx.loaded, "Choose a valid file");
              let records = ctx
                .parse(ctx.upload)
                .slice(1)
                .map((r) => ctx.loaded.order.map((i) => r[i]));
              let b = {
                ref: "IMP-" + (ctx.w.batches.length + 1),
                items: ctx.loaded.items,
                records,
                stage: "Validated",
                by: ctx.role,
                applied: 0,
                time: ctx.dateTime(),
              };
              ctx.w.batches.unshift(b);
              ctx.batch = 0;
              ctx.done("Validated " + b.ref, 56);
            }),
            ctx.to(56),
          ),
      ) +
      ctx.card(
        "Validation history",
        ctx.table(
          "Reference|Time|Status|Review",
          ctx.w.batches.map((b, i) => [
            b.ref,
            b.time,
            b.stage,
            ctx.link("Review", () => {
              ctx.batch = i;
              ctx.go(56);
            }),
          ]),
        ),
      )
    );
  }
  let b = ctx.w.batches[ctx.batch] || ctx.w.batches[0];
  if (!b)
    return ctx.deny(
      "Validate a sample CSV to open the reconciliation grid.",
      55,
    );
  let n = b.items.length,
    ks = ["Accepted", "Duplicate", "Rejected", "Quarantined"],
    counts = ks.map((k) => b.items.filter((x) => x.kind === k).length),
    ok = !b.fault && counts.reduce((x, y) => x + y, 0) === n;
  function owner() {
    ctx.check(ctx.role === 6, "Switch to Operations lead");
    ctx.check(ok, "Resolve the mismatch first");
  }
  return (
    ctx.cmd(ctx.to(55, "All batches"), ctx.badge(b.ref), ctx.badge(b.stage)) +
    ctx.metric(
      ["Input", n + Number(!!b.fault)],
      ...ks.map((k, i) => [k, counts[i]]),
      ["Applied", b.applied],
    ) +
    ctx.card(
      ok ? "Balanced · Review eligible rows only" : "Blocked · Mismatch",
      ctx.table(
        "Record|Source|Revision|Outcome|Reason",
        b.items.map((x) => [
          x.no,
          ctx.E(x.id),
          x.rev,
          x.kind,
          ctx.E(x.reason || x.result || "—"),
        ]),
      ) +
        ctx.cmd(
          ctx.act("Correct source", () => {
            ctx.upload =
              ctx.profiles[0].join(",") +
              "\n" +
              b.records
                .map((r) =>
                  r.map((v) => '"' + v.replaceAll('"', '""') + '"').join(","),
                )
                .join("\n");
            ctx.mapV = 0;
            ctx.loaded = null;
            ctx.go(55);
          }),
          ctx.act(
            b.fault ? "Restore balance" : "Test mismatch",
            () => {
              b.fault = !b.fault;
              b.stage = "Validated";
              ctx.save();
              ctx.render();
            },
            "",
            b.stage === "Completed" || b.stage === "Queued" || ctx.role !== 6,
          ),
          ctx.primary(
            "Request review",
            () => {
              owner();
              ctx.check(counts[0] > 0, "No eligible rows");
              b.stage = "Pending";
              ctx.done("Import review requested");
            },
            b.stage !== "Validated" || !ok,
          ),
          ctx.act(
            "Approve eligible rows",
            () => {
              ctx.check(ctx.role === 1, "Switch to Branch manager for review");
              b.stage = "Approved";
              ctx.done("Batch approved");
            },
            "",
            b.stage !== "Pending" || !ok,
          ),
          ctx.act(
            "Return",
            () => {
              ctx.check(ctx.role === 1, "Branch manager review required");
              b.stage = "Validated";
              ctx.done("Batch returned");
            },
            "",
            b.stage !== "Pending",
          ),
          ctx.primary(
            "Queue application",
            () => {
              owner();
              ctx.yes(
                "Apply " + counts[0] + " eligible rows to demo inventory?",
              );
              b.stage = "Queued";
              ctx.done("Batch queued");
            },
            b.stage !== "Approved" || !ok,
          ),
          ctx.primary(
            b.stage === "Completed" ? "Replay safely" : "Check job and apply",
            () => {
              owner();
              if (b.stage === "Completed")
                return ctx.notify(
                  "Already completed · " +
                    b.applied +
                    " applied. No additional writes.",
                );
              ctx.w.seen = ctx.w.seen || {};
              b.items.forEach((x, i) => {
                if (x.kind !== "Accepted") return;
                let [ref, rev, model, price] = b.records[i],
                  key = "stock:" + ref;
                if (
                  b.records.some(
                    (r, j) =>
                      j !== i &&
                      r[0] === ref &&
                      r[1] === rev &&
                      (r[2] !== model || r[3] !== price),
                  )
                )
                  return (x.result = "Conflict held");
                if (ctx.w.seen[key] >= +rev)
                  return (x.result = "Already recorded or stale");
                let old = ctx.w.stock.find((z) => z.code === ref);
                if (old) return (x.result = "Existing unit · manual review");
                ctx.w.seen[key] = +rev;
                ctx.w.stock.push({
                  code: ref,
                  model,
                  price: +price,
                  discount: 0,
                  desc: "Imported · r" + rev,
                  color: "#9dbad6",
                  qty: 1,
                });
                x.result = "Applied";
                b.applied++;
              });
              b.stage = "Completed";
              ctx.done("Batch reconciled · " + b.applied + " applied");
            },
            !["Queued", "Completed"].includes(b.stage),
          ),
          ctx.to(33, "Stock"),
        ) +
        ctx.note(
          "Independent review uses the Branch manager demo role. Operations lead can apply once. Revalidate a corrected file as a new batch.",
        ),
    )
  );
}
