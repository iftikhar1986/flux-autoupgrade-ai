const D = require("decimal.js");
module.exports = async function offers(c) {
  const {
    i,
    actor,
    role,
    check,
    id,
    b,
    one,
    get,
    add,
    update,
    all,
    record,
    save,
    list,
    view,
    hash,
    uuid,
    k,
    now,
    later,
    today,
    transition,
    cleared,
  } = c;
  const latest = async (parent_id) =>
    (
      await all(
        "records",
        { kind: "settlement", parent_id },
        { order: [["created_at", "DESC"]], limit: 1 },
      )
    )[0];
  async function credit(x) {
    const ins = await one("inspections", { case_id: x });
    if (ins)
      for (const v of await all("valuations", { inspection_id: ins.id })) {
        const a = await one("approvals", {
          valuation_id: v.id,
          decision: "approve",
        });
        if (a) return a;
      }
    check(false, "Approval required");
  }
  switch (i) {
    case 70: {
      const stock = await get("stock", b.stockId),
        x = await get("cases", b.caseId);
      check(stock.available && x.state === "approved");
      for (const hold of await all("reservations", { released_at: null })) {
        if (hold.stock_id !== stock.id && hold.case_id !== x.id) continue;
        check(hold.expires_at <= now, "Already reserved");
        await update("reservations", hold.id, { released_at: now });
      }
      return save("reservations", {
        stock_id: stock.id,
        case_id: x.id,
        expires_at: later(24),
      });
    }
    case 71:
    case 72: {
      const a = await credit(id),
        s = await list("stock", { available: true });
      return {
        ...s,
        items: s.items.map((x) => ({
          ...x,
          difference: new D(x.price).minus(a.approved_credit).toFixed(2),
        })),
      };
    }
    case 73: {
      const x = await latest(id);
      check(x, "Review missing", 404);
      return { id: x.id, ...x.payload };
    }
    case 74: {
      check(
        (await get("cases")).state === "approved" &&
          +b.verifiedAmount >= 0 &&
          !(await one("offers", { case_id: id })),
      );
      return {
        id: (await record("settlement", id, b)).id,
        revision: 1,
        state: b.outcome,
      };
    }
    case 75: {
      const p = await one("finance_plans", { offer_id: id });
      check(p, "Plan missing", 404);
      return {
        ...view(p),
        installments: (
          await all(
            "installments",
            { finance_plan_id: p.id },
            { order: [["sequence_no", "ASC"]] },
          )
        ).map(view),
      };
    }
    case 76: {
      const offer = await get("offers");
      check(
        offer.state === "approved" &&
          b.months > 0 &&
          b.months <= 120 &&
          +b.deposit >= 0 &&
          +b.deposit <= +offer.balance &&
          +b.charges >= 0,
      );
      const total = new D(offer.balance).minus(b.deposit).plus(b.charges),
        part = total.div(b.months).toDecimalPlaces(2, D.ROUND_DOWN);
      const plan = await save("finance_plans", {
        offer_id: id,
        deposit: b.deposit,
        charges: b.charges,
        months: b.months,
        total_due: total.toFixed(2),
      });
      await record("terms", plan.id, { termsRef: b.termsRef });
      for (let j = 1; j <= b.months; j++) {
        const date = new Date(now);
        date.setUTCDate(1);
        date.setUTCMonth(date.getUTCMonth() + j);
        await add("installments", {
          finance_plan_id: plan.id,
          sequence_no: j,
          amount: (j === b.months
            ? total.minus(part.times(j - 1))
            : part
          ).toFixed(2),
          due_on: date.toISOString().slice(0, 10),
        });
      }
      return plan;
    }
    case 78: {
      const x = await get("cases", b.caseId),
        a = await credit(x.id),
        s = await get("stock", b.stockId),
        h = await get("reservations", b.reservationId),
        review = await latest(x.id);
      check(
        x.state === "approved" &&
          a.id === b.approvalId &&
          s.available &&
          h.stock_id === s.id &&
          h.case_id === x.id &&
          !h.released_at &&
          new Date(b.expiresAt) <= h.expires_at &&
          new Date(b.expiresAt) > now,
        "Check approval, stock and expiry",
      );
      check(
        review?.id === b.financeReviewId &&
          review.payload.outcome === "verified" &&
          +b.fees >= 0,
        "Verified settlement required",
      );
      const f = review.payload;
      const row = await save("offers", {
        case_id: x.id,
        approval_id: a.id,
        reservation_id: h.id,
        revision: 1,
        price: s.price,
        bonus: 0,
        discount: 0,
        settlement: f.verifiedAmount,
        fees: b.fees,
        credit: a.approved_credit,
        balance: new D(s.price)
          .plus(b.fees)
          .plus(f.verifiedAmount)
          .minus(a.approved_credit)
          .toFixed(2),
        terms: { ref: b.termsRef },
        expires_at: b.expiresAt,
        state: "approved",
      });
      await add("finance_reviews", {
        offer_id: row.id,
        officer_id: review.actor_id,
        settlement_ref: f.settlementRef,
        verified_amount: f.verifiedAmount,
        outcome: f.outcome,
        reason: f.reason,
        checked_at: now,
      });
      return row;
    }
    case 79:
    case 88: {
      const items = [];
      for (const p of await all("postings", { offer_id: id })) {
        if (i === 88)
          items.push(
            ...(await all("artifacts", { posting_id: p.id })).map(view),
          );
        else
          for (const h of await all("handoffs", { posting_id: p.id }))
            items.push(
              ...(await all("responses", { handoff_id: h.id })).map(view),
            );
      }
      return { items };
    }
    case 80: {
      const h = await get("handoffs", b.handoffId),
        p = await get("postings", h.posting_id),
        o = await get("offers"),
        x = await get("cases", o.case_id);
      check(
        p.offer_id === id &&
          x.state === "sent" &&
          o.state === "issued" &&
          o.expires_at > now &&
          new Date(b.eventAt) >= h.handed_at &&
          new Date(b.eventAt) <= now,
      );
      const row = await save("responses", {
        handoff_id: h.id,
        outcome: b.outcome,
        event_at: b.eventAt,
        reason: b.reason,
      });
      await update("offers", id, { state: b.outcome });
      if (b.outcome !== "accepted")
        await update("reservations", o.reservation_id, { released_at: now });
      await transition(x, b.outcome);
      return row;
    }
    case 81:
      return list("deliveries", { case_id: id });
    case 83:
      return list("resales", { delivery_id: id });
    case 84: {
      const d = await get("deliveries"),
        a = await credit(d.case_id);
      const row = await save("resales", {
        delivery_id: id,
        proceeds: b.proceeds,
        acquisition: a.approved_credit,
        repairs: b.repairs,
        holding: b.holding,
        selling: b.selling,
        sold_on: today,
      });
      return {
        ...row,
        profit: new D(b.proceeds)
          .minus(D.sum(a.approved_credit, b.repairs, b.holding, b.selling))
          .toFixed(2),
      };
    }
    case 85: {
      const saga = await one("sagas", { case_id: id, kind: "trade" });
      return {
        ...(await list("case_events", { case_id: id })),
        workflowId: saga?.id,
      };
    }
    case 89: {
      const f = await save("files", {
        object_key: uuid(),
        storage_version: "1",
        checksum: b.file,
        scan_state: "quarantined",
        hold: false,
      });
      await record("blob", f.id, {
        bytes: c.file.buffer.toString("base64"),
        purpose: b.purpose,
      });
      return { ...f, state: "quarantined" };
    }
    case 90: {
      if ((await get("files")).storage_version === "csv")
        return require("./services/reports").download(c);
      await cleared(id);
      const f = await one("records", {
        kind: "blob",
        parent_id: id,
        actor_id: actor,
      });
      check(f, "No personal artifact", 403);
      return f.payload;
    }
    case 92: {
      const p = await get("postings", b.postingId),
        o = await get("offers"),
        x = await get("cases", o.case_id);
      check(
        b.simulated &&
          b.confirmed &&
          p.offer_id === id &&
          o.state === "approved" &&
          x.state === "approved",
        "Only confirmed simulations allowed",
      );
      const h = await save("handoffs", {
        posting_id: p.id,
        actor_id: actor,
        handed_at: now,
        channel: b.channel,
        simulated: true,
        operation_key: k,
      });
      await update("offers", id, { state: "issued" });
      await transition(x, "sent");
      return h;
    }
    case 93: {
      const o = await get("offers"),
        snapshot = view(o);
      check(
        o.state === "approved" &&
          o.expires_at > now &&
          hash(JSON.stringify(snapshot)) === b.pairDigest,
        "Reload offer digest",
      );
      const p = await save("postings", {
        offer_id: id,
        document_no: uuid(),
        snapshot,
        digest: b.pairDigest,
        posted_at: now,
      });
      for (const locale of ["en", "ar"]) {
        const bytes = await require("./services/pdf")(
          snapshot,
          p.document_no || p.documentNo,
          locale,
        );
        const f = await add("files", {
          object_key: uuid(),
          storage_version: "1",
          checksum: hash(bytes),
          scan_state: "cleared",
          hold: false,
        });
        await record("blob", f.id, {
          bytes: bytes.toString("base64"),
          purpose: "offer-pdf",
        });
        await add("artifacts", {
          posting_id: p.id,
          file_id: f.id,
          locale,
          terms_digest: p.digest,
        });
      }
      return p;
    }
    case 95:
      check(
        (await get("notifications")).recipient_id === actor,
        "Private",
        403,
      );
      return view(
        await update("notifications", id, {
          state: b.read ? "read" : "unread",
        }),
      );
    case 97:
      await add("alert_events", {
        alert_id: id,
        actor_id: actor,
        kind: "acknowledge",
        reason: b.note,
        occurred_at: now,
      });
      return view(
        await update("alerts", id, {
          state: "acknowledged",
          acknowledged_at: now,
          owner_id: actor,
        }),
      );
    case 104:
      await get("customers", b.customerId);
      return save("retention_holds", {
        resource_type: "customer",
        resource_id: b.customerId,
        reason: b.purpose + " " + b.reason,
      });
    case 108: {
      await get("branches", c.branch);
      const versions = await all("message_templates", {
        code: b.purpose,
        locale: b.language,
      });
      const row = await save("message_templates", {
        code: b.purpose,
        revision: 1 + Math.max(0, ...versions.map((v) => v.revision)),
        locale: b.language,
        body_text: b.body,
        purpose: b.purpose,
      });
      const proposal = await require("./services/governance").request(
        c,
        108,
        row.id,
        { ...b, revision: row.revision },
      );
      return {
        ...row,
        state: "requested",
        reviewId: proposal.id,
        effectiveAt: b.effectiveAt,
      };
    }
    default:
      check(false, "Unavailable", 501);
  }
};
