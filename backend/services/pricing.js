const D = require("decimal.js");
function ensure(ok) {
  if (!ok)
    throw Object.assign(Error("Invalid or incomplete valuation policy"), {
      status: 409,
    });
}
function amount(v) {
  const d = new D(v);
  ensure(d.isFinite() && d.gte(0));
  return d;
}
// Only values on the bound policy enter pricing. Never price the same deduction group twice.
function calculate({
  score,
  rules,
  amount: base,
  findings = [],
  history = {},
  mileageKm,
}) {
  const market = amount(base),
    lines = [],
    groups = new Set(),
    categories = new Map();
  ensure(amount(score).lte(100));
  const fixed = (code, v) => lines.push({ code, amount: amount(v).toFixed(2) });
  if (!rules.adjustments) {
    fixed("margin", rules.margin);
    fixed(
      "condition",
      new D(100).minus(score).times(amount(rules.deductionPerPoint)),
    );
  } else {
    ensure(Array.isArray(rules.adjustments));
    for (const r of rules.adjustments) {
      ensure(
        r.code &&
          r.category &&
          r.group &&
          (r.fixed != null || r.percent != null),
      );
      if (r.item) {
        const match = findings.find((f) => f.code === r.item);
        ensure(match && r.maxScore != null);
        if (amount(match.score).gt(amount(r.maxScore))) continue;
      }
      if (r.minMileageKm != null) {
        ensure(mileageKm != null);
        if (amount(mileageKm).lt(amount(r.minMileageKm))) continue;
      }
      if (r.service != null && r.service !== history.service) continue;
      if (r.accident != null && r.accident !== history.accident) continue;
      ensure(!groups.has(r.group));
      groups.add(r.group);
      const percent = amount(r.percent ?? 0);
      ensure(percent.lte(100));
      const raw = amount(r.fixed ?? 0)
        .plus(market.times(percent).div(100))
        .toDecimalPlaces(2);
      const used = categories.get(r.category) || new D(0);
      const cap = rules.categoryCaps?.[r.category];
      const cost =
        cap == null ? raw : D.min(raw, D.max(0, amount(cap).minus(used)));
      categories.set(r.category, used.plus(cost));
      lines.push({
        code: r.code,
        group: r.group,
        category: r.category,
        amount: cost.toFixed(2),
      });
    }
  }
  const sum = lines.reduce((n, v) => n.plus(v.amount), new D(0));
  const total =
    rules.maxDeductions == null ? sum : D.min(sum, amount(rules.maxDeductions));
  const bonus = amount(rules.approvedBonus ?? 0),
    floor = amount(rules.floor ?? 0);
  let value = D.max(floor, market.minus(total).plus(bonus));
  if (rules.ceiling != null) {
    ensure(amount(rules.ceiling).gte(floor));
    value = D.min(value, rules.ceiling);
  }
  return {
    market: market.toFixed(2),
    lines,
    totalDeductions: total.toFixed(2),
    bonus: bonus.toFixed(2),
    value: value.toFixed(2),
  };
}
module.exports = { calculate };
