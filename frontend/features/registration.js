export function startRegistration(ctx) {
  return () => {
    ctx.draftPerson = true;
    ctx.go(18);
  };
}

export function records(ctx) {
  let people = ctx.w.people,
    cars = ctx.w.vehicles,
    p = people[ctx.curCustomer],
    v = cars[ctx.curVehicle],
    camp = ctx.w.campaigns[ctx.campaign];
  switch (ctx.page) {
    case 17: {
      const runSearch = () => {
        let term = ctx.req("term").toLowerCase();
        ctx.$("found").innerHTML = ctx.table(
          "Reference|Customer|Phone|Vehicles|Status|Action",
          people.flatMap((x, i) =>
            [ctx.personList()[i], x.phone]
              .join(" ")
              .toLowerCase()
              .includes(term)
              ? [
                  [
                    "C" + (100 + i),
                    ctx.E(x.name),
                    "•••• " + ctx.E(x.phone.slice(-4)),
                    cars.filter((t) => t.owner === i).length,
                    x.duplicateCandidate ? ctx.badge("Duplicate phone", "amber") : "Verified",
                    ctx.link("Open profile", () => {
                      ctx.curCustomer = i;
                      ctx.draftPerson = false;
                      ctx.go(18);
                    }),
                  ],
                ]
              : [],
          ),
        );
      };
      ctx.after.push(() => {
        if (ctx.$("term"))
          ctx.$("term").onkeydown = (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              runSearch();
            }
          };
      });
      return ctx.card(
        "Customer lookup",
        ctx.cmd(
          ctx.F("term", "Name, reference or phone"),
          ctx.primary("Search", runSearch),
          ctx.act("Register customer", startRegistration(ctx)),
        ) +
          "<div id=found>" +
          ctx.note(
            "Search for a name such as Sara, a mobile number or customer reference.",
          ) +
          "</div>",
      );
    }
    case 18: {
      let a = ctx.draftPerson ? {} : p || {};
      return ctx.card(
        a.name ? "Edit customer" : "New customer",
        ctx.fields(
          ctx.F("name", "Full name", a.name, "text", "maxlength=120"),
          ctx.F("phone", "Mobile · +974", a.phone?.replaceAll(" ", "")),
          ctx.F("email", "Email (optional)", a.email),
          ctx.F("ev", "Consent evidence reference", a.evidence),
        ) +
          ctx.cmd(
            ctx.C("sms", "Allow promotional SMS", a.sms),
            ctx.C("mailing", "Allow promotional email", a.mail),
          ) +
          ctx.cmd(
            ctx.primary("Save and select vehicle", () => {
              let name = ctx.req("name").trim(),
                phone = ctx.req("phone"),
                email = ctx.V("email");
              ctx.check(
                name.length <= 120,
                "Full name must be 120 characters or fewer",
              );
              ctx.check(/^\d{8}$/.test(phone), "Use 8 mobile digits");
              let dupPhone = people.some(
                (z) => z !== a && z.phone.replaceAll(" ", "") === phone,
              );
              ctx.check(
                (!email && !ctx.on("mailing")) || /^\S+@\S+\.\S+$/.test(email),
                "Check email",
              );
              if (ctx.on("mailing") || ctx.on("sms")) ctx.req("ev");
              if (!a.name) {
                ctx.curCustomer = people.length;
                people.push(a);
                a.due = ctx.days(365);
              }
              Object.assign(a, {
                name,
                phone,
                email,
                duplicateCandidate: dupPhone,
                evidence: ctx.V("ev"),
                sms: ctx.on("sms"),
                mail: ctx.on("mailing"),
                effective: ctx.dateTime(),
              });
              ctx.draftPerson = false;
              ctx.draftCar = true;
              ctx.done(
                dupPhone
                  ? "Profile saved as candidate for duplicate-phone review"
                  : "Profile and preferences saved",
                19,
              );
            }),
            ctx.to(17),
            p && !ctx.draftPerson ? ctx.to(52) : "",
          ),
      );
    }
    case 19:
      return ctx.card(
        "Registered vehicles",
        ctx.cmd(
          ctx.act(
            "Register vehicle",
            () => {
              ctx.check(p, "Register a customer first");
              ctx.draftCar = true;
              ctx.go(20);
            },
            "primary",
          ),
          ctx.to(17, "Change customer"),
        ) +
          ctx.row("Selected customer", p?.name || "None") +
          ctx.searchable(
            "Reference|Plate|Model|Year|Owner|Action",
            cars.map((a, i) => [
              "V" + (100 + i),
              "•••" + ctx.E(a.plate.slice(-3)),
              ctx.E(a.model),
              a.year,
              ctx.E(people[a.owner].name),
              ctx.link("View", () => {
                ctx.curVehicle = i;
                ctx.curCustomer = a.owner;
                ctx.draftCar = false;
                ctx.go(20);
              }),
            ]),
          ),
      );
    case 20: {
      if (!p)
        return ctx.deny("Register a customer before adding a vehicle.", 17);
      let a = ctx.draftCar ? {} : v || {};
      const MAKES = {
        Volkswagen: ["Tiguan", "Touareg", "Golf"],
        Škoda: ["Kodiaq", "Karoq", "Octavia"],
        Audi: ["Q5", "Q7", "A4"],
        Toyota: ["RAV4", "Camry", "Land Cruiser"],
        Nissan: ["X-Trail", "Patrol", "Altima"],
      };
      const curMake =
        a.make ||
        Object.keys(MAKES).find((m) => (a.model || "").startsWith(m)) ||
        "Volkswagen";
      const curModelOnly =
        a.modelOnly ||
        (a.model ? a.model.replace(curMake + " ", "") : "Tiguan");
      ctx.after.push(() => {
        if (ctx.$("make"))
          ctx.$("make").onchange = () => {
            let m = ctx.V("make");
            let list = MAKES[m] || [];
            ctx.$("model").innerHTML = ctx.opt(list, 0);
            ctx.$("trim").value = "";
          };
      });
      return ctx.card(
        "Vehicle registration",
        ctx.fields(
          ctx.S(
            "owner",
            "Owner",
            ctx.personList(),
            ctx.personList()[ctx.curCustomer],
          ),
          ctx.F("plate", "Plate or VIN", a.plate),
          ctx.S("make", "Make", Object.keys(MAKES), curMake),
          ctx.S("model", "Model", MAKES[curMake] || [curModelOnly], curModelOnly),
          ctx.F("trim", "Trim", a.trim ?? (ctx.draftCar ? "" : "Comfort")),
          ctx.N("year", "Model year", a.year || 2022),
          ctx.N("km", "Odometer (km)", a.km ?? ""),
          ctx.S(
            "acc",
            "Accident history",
            ["", "None reported", "Minor incident", "Major incident", "Unknown"],
            a.accident ?? "",
          ),
          ctx.S(
            "service",
            "Service history",
            ["", "Complete", "Partial", "Unavailable"],
            a.service ?? "",
          ),
          ctx.F(
            "proof",
            "Ownership evidence",
            a.proof || (a.plate ? "Sample record" : ""),
          ),
        ) +
          ctx.cmd(
            ctx.primary("Verify and continue", () => {
              let raw = ctx.req("plate").toUpperCase().replace(/\s+/g, ""),
                norm = raw.replace(/[^A-Z0-9]/g, ""),
                owner = ctx.$("owner").selectedIndex;
              if (norm.length >= 13) {
                ctx.check(
                  norm.length === 17 && /^[A-HJ-NPR-Z0-9]{17}$/.test(norm),
                  "VIN must be 17 characters and cannot contain I, O, or Q",
                );
              }
              let plate = norm.length === 17 ? norm : ctx.req("plate").toUpperCase().replace(/\s+/g, " ");
              ctx.check(
                !cars.some(
                  (t) =>
                    t !== a &&
                    t.plate.replace(/[^A-Z0-9]/gi, "").toUpperCase() === norm,
                ),
                "Duplicate plate or VIN. Use the vehicle registry.",
              );
              let make = ctx.req("make"),
                modelOnly = ctx.req("model"),
                accident = ctx.req("acc"),
                service = ctx.req("service");
              let values = {
                owner,
                plate,
                make,
                modelOnly,
                model: make + " " + modelOnly,
                trim: ctx.req("trim"),
                year: ctx.amount("year", 1980, 2027, true),
                km: ctx.amount("km", 0, 2000000, true),
                accident,
                service,
                proof: ctx.req("proof"),
              };
              if (a.plate && owner !== a.owner) {
                ctx.check(
                  !ctx.db.some(
                    (t) => t.vehicle === ctx.curVehicle && !t.decision,
                  ),
                  "Resolve active cases first",
                );
                ctx.check(
                  ctx.role === 1,
                  "Manager review required for an ownership change",
                );
                ctx.yes("Transfer this vehicle to the verified owner?");
              }
              if (!a.plate) {
                ctx.curVehicle = cars.length;
                cars.push(a);
              }
              Object.assign(a, values);
              ctx.curCustomer = owner;
              ctx.draftCar = false;
              ctx.done("Ownership and vehicle verified", 24);
            }),
            ctx.to(19),
          ),
      );
    }
    case 21:
      return ctx.card(
        "Campaign versions",
        ctx.cmd(
          ctx.primary("New campaign", () => {
            ctx.campaign = -1;
            ctx.go(22);
          }),
          ctx.to(24),
        ) +
          ctx.searchable(
            "Campaign|Version|Policy reference|Window|Credit bonus|State|Action",
            ctx.w.campaigns.map((a, i) => [
              ctx.E(a.name),
              "v" + a.v,
              ctx.E(a.policyRef || "POL-2026-0" + a.v),
              a.from + " – " + a.end,
              ctx.money(a.bonus),
              a.state,
              ctx.link("Open", () => {
                ctx.campaign = i;
                ctx.go(22);
              }),
            ]),
          ),
      );
    case 22: {
      let a = camp || {};
      if (camp && a.state !== "Draft")
        return ctx.card(
          ctx.E(a.name) + " v" + a.v,
          ctx.rowsOf([
            ["Status", a.state],
            ["Year range", a.min + " – " + a.max],
            ["Model", a.model],
            ["Bonus", ctx.money(a.bonus)],
            ["Valid", a.from + " – " + a.end],
          ]) +
            ctx.cmd(
              ctx.act("New revision", () => {
                ctx.campaign = ctx.w.campaigns.length;
                ctx.w.campaigns.push({
                  ...a,
                  v:
                    Math.max(
                      ...ctx.w.campaigns
                        .filter((k) => k.name === a.name)
                        .map((k) => k.v),
                    ) + 1,
                  state: "Draft",
                });
                ctx.done("Campaign revision started");
              }),
              a.state === "Review"
                ? ctx.primary("Approve and publish", () => {
                    ctx.check(
                      ctx.role === 1 && ctx.role !== a.by,
                      "Use an independent branch manager",
                    );
                    a.state = "Published";
                    ctx.done("Campaign published", 21);
                  })
                : ctx.to(24),
              ctx.to(21),
            ),
        );
      return ctx.card(
        "Eligibility · " + ctx.E(ctx.w.branch),
        ctx.fields(
          ctx.F("cn", "Campaign", a.name),
          ctx.F("from", "Start", a.from || ctx.today(), "date"),
          ctx.F("end", "End", a.end || ctx.days(90), "date"),
          ctx.S("model", "Trade-in model", ["All", ...ctx.models], a.model),
          ctx.N("min", "Earliest year", a.min || 2017),
          ctx.N("max", "Latest year", a.max || 2026),
          ctx.N("bonus", "Credit bonus · QAR", a.bonus || 0),
          ctx.S("stack", "Allow vehicle discount", ["Yes", "No"], a.stack),
        ) +
          ctx.cmd(
            ...["Save draft", "Test eligibility", "Submit for review"].map(
              (t, i) =>
                ctx.act(
                  t,
                  () => {
                    let b = {
                      name: ctx.req("cn"),
                      v: a.v || 1,
                      from: ctx.req("from"),
                      end: ctx.req("end"),
                      min: ctx.amount("min", 1980, 2027, true),
                      max: ctx.amount("max", 1980, 2027, true),
                      bonus: ctx.amount("bonus", 0, 50000),
                      stack: ctx.V("stack"),
                      model: ctx.V("model"),
                      state: i === 2 ? "Review" : "Draft",
                      by: ctx.role,
                    };
                    ctx.check(
                      b.from <= b.end && b.min <= b.max,
                      "Check date and model year ranges",
                    );
                    if (i === 1)
                      return ctx.modal(
                        "Eligibility today",
                        ctx.table(
                          "Vehicle|Year|Result",
                          cars.map((z) => {
                            const reasons = [];
                            if (b.from > ctx.today() || b.end < ctx.today())
                              reasons.push("Outside campaign dates (" + b.from + "–" + b.end + ")");
                            if (z.year < b.min || z.year > b.max)
                              reasons.push("Year " + z.year + " outside " + b.min + "–" + b.max);
                            if (b.model !== "All" && z.model !== b.model)
                              reasons.push("Model " + z.model + " != " + b.model);
                            return [
                              ctx.E(z.model),
                              z.year,
                              reasons.length ? reasons.join("; ") : "Match",
                            ];
                          }),
                        ),
                      );
                    if (i === 2)
                      ctx.check(
                        ctx.role !== 1,
                        "A different role must submit for manager review",
                      );
                    if (camp) Object.assign(a, b);
                    else {
                      ctx.campaign = ctx.w.campaigns.length;
                      ctx.w.campaigns.push(b);
                    }
                    ctx.done("Campaign " + b.state);
                  },
                  i === 2 ? "primary" : "",
                ),
            ),
          ),
      );
    }
    case 24: {
      if (!cars.length) return ctx.deny("Register a customer and vehicle.", 17);
      let list = ctx.w.campaigns.filter((t) => t.state === "Published"),
        draft =
          ctx.c?.stage === 24 && ctx.c.vehicle === ctx.curVehicle
            ? ctx.c
            : null;
      return ctx.card(
        "Application intake",
        ctx.fields(
          ctx.S(
            "vehicle",
            "Verified vehicle and owner",
            cars.map(
              (t, i) =>
                "V" +
                (i + 100) +
                " · " +
                t.plate +
                " · " +
                people[t.owner].name,
            ),
            "V" +
              (ctx.curVehicle + 100) +
              " · " +
              v.plate +
              " · " +
              people[v.owner].name,
          ),
          ctx.S(
            "camp",
            "Campaign",
            list.map((t) => t.name + " v" + t.v),
            draft?.campaign,
          ),
          ctx.S(
            "source",
            "Source",
            ["Walk-in", "Referral", "Website", "Phone"],
            draft?.ref,
          ),
          ctx.F("note", "Disclosure notes", draft?.notes),
        ) +
          ctx.cmd(
            ctx.C("verify", "Ownership, mileage and disclosures checked"),
          ) +
          ctx.cmd(
            ...["Save draft", "Submit for inspection"].map((l, i) =>
              ctx.act(
                l,
                () => {
                  let j = ctx.$("vehicle").selectedIndex,
                    t = cars[j],
                    person = people[t.owner],
                    a = list[ctx.$("camp").selectedIndex],
                    old = ctx.db.find((x) => x.vehicle === j && !x.decision);
                  ctx.check(
                    !old || old.stage === 24,
                    "Active application exists. Resume from the case queue.",
                  );
                  ctx.check(
                    a && ctx.eligible(a, t),
                    "Campaign is not eligible for this vehicle.",
                  );
                  if (i)
                    ctx.check(
                      ctx.on("verify"),
                      "Verify ownership and disclosures.",
                    );
                  let rec = old || {
                    id: (ctx.db[0]?.id || 1042) + 1,
                    stamp: Date.now(),
                    date: ctx.today(),
                    history: [],
                    offers: [],
                    photos: [],
                    short: [],
                    condition: [0, 0, 0, 0],
                    margin: 6500,
                    valid: ctx.w.policy,
                    owner: ctx.w.staff[0].name,
                  };
                  Object.assign(rec, t, {
                    name: person.name,
                    phone: person.phone,
                    email: person.email,
                    owner: ctx.w.staff[0].name,
                    vehicle: j,
                    person: t.owner,
                    ref: ctx.V("source"),
                    notes: ctx.V("note"),
                    campaign: a.name + " v" + a.v,
                    bonus: a.bonus,
                    stack: a.stack,
                    stage: i ? 25 : 24,
                    base: Math.max(
                      0,
                      (ctx.prices[ctx.models.indexOf(t.model)] || 0) +
                        (t.year - 2022) * 4500,
                    ),
                  });
                  if (!old) ctx.db.unshift(rec);
                  ctx.w.selected = ctx.db.indexOf(rec);
                  ctx.c = rec;
                  ctx.curVehicle = j;
                  ctx.curCustomer = t.owner;
                  ctx.caseFilter = "";
                  ctx.done(
                    i ? "Submitted for inspection" : "Draft saved",
                    i ? 25 : 23,
                    ctx.c,
                  );
                },
                i ? "primary" : "",
              ),
            ),
            ctx.to(19),
          ),
      );
    }
  }
}
