const { calculate } = require("./pricing");
function template(rules) {
  const spec = rules.inspection ?? require("./inspection-training.json");
  if (
    !spec.items?.length ||
    new Set(spec.items.map((t) => t.code)).size !== spec.items.length ||
    !spec.items.every((t) => t.code && Number(t.weight ?? 1) > 0)
  )
    throw Object.assign(Error("Invalid inspection policy"), { status: 409 });
  return spec;
}
function eligible(campaign, vehicle) {
  const r = campaign.eligibility;
  return (
    (!r.models?.length || r.models.includes(vehicle.model)) &&
    (!r.trims?.length || r.trims.includes(vehicle.trim_code)) &&
    (!r.fromYear || vehicle.model_year >= r.fromYear) &&
    (!r.throughYear || vehicle.model_year <= r.throughYear)
  );
}
module.exports = { template, calculate, eligible };
