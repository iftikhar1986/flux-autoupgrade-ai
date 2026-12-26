import { setup } from "@/features/administration";
import { downloadBlob } from "@/lib/download";
import { reports } from "@/features/analytics";
import { records } from "@/features/registration";
import { appraisal } from "@/features/inspection";
import { vehicles } from "@/features/inventory";
import { exchange } from "@/features/offers";
import { operations } from "@/features/governance";
import { imports } from "@/features/imports";
import routes from "./routes.json";
const pathsForScreens = routes.map((r) => "/demo" + r);
// The original local workflow engine is scoped to one mounted portal.
export function createPortal(paint) {
  const $ = (id) => document.getElementById(id),
    esc = (x) =>
      String(x ?? "").replace(
        /[&<>"']/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[c],
      ),
    money = (n) =>
      "QAR " +
      Number(n).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    logo =
      '<div class="logo"><i></i><b>FLUX</b><span>AutoUpgrade AI</span></div>';
  const paths = [
    "",
    "M9 4H4v16h5M13 7l5 5-5 5M7 12h11",
    "M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z",
    "M16 21v-2a5 5 0 00-5-5H8a5 5 0 00-5 5v2M14 7a4 4 0 11-8 0 4 4 0 018 0M19 9v6M16 12h6",
    "M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1",
    "M8 5H4v16h16V5h-4M8 3h8v4H8zM8 14l3 3 5-6",
    "M4 2h16v20H4zM8 6h8v3H8zM8 13h1m5 0h1M8 17h1m5 0h1",
    "M21 12a9 9 0 11-18 0 9 9 0 0118 0M8 12l3 3 5-6",
    "M3 17v-6l3-6h12l3 6v6H3zM3 11h18M6 14h2m8 0h2M5 17v3m14-3v3",
    "M5 2h10l4 4v16H5zM14 2v6h5M9 12h6m-6 4h6",
    "M3 4h18v13H9l-6 4zM8 9h8m-8 4h5",
    "M4 6h16M4 12h16M4 18h16",
    "M10 4H4v16h6m5-13 5 5-5 5M9 12h11",
  ];
  function icon(i) {
    return (
      '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      paths[i] +
      '"/></svg>'
    );
  }
  function car(color = "#d3e8f7", id = 0) {
    return `<svg class="car" viewBox="0 0 560 215" aria-label="Illustration of a crossover" role=img><defs><linearGradient id="paint${id}" x2=".08" y2="1"><stop stop-color="white"/><stop offset=".25" stop-color="${color}"/><stop offset=".58" stop-color="${color}"/><stop offset="1" stop-color="#35516a"/></linearGradient></defs><ellipse cx="271" cy="185" rx="246" ry="13" fill="#03172e" opacity=".2"/><path d="M25 150L30 101 47 80 39 65 88 60Q130 24 169 22L306 22Q340 23 411 79L494 96Q528 104 533 126L538 164 509 173H47L22 163Z" fill="url(#paint${id})" stroke="#416079" stroke-width="2"/><path d="M71 74L132 40Q145 33 174 32H300Q333 33 387 80L182 79Z" fill="#102c43" stroke="#dcecf3" stroke-width="3"/><path fill="#274d68" d="M146 40H224V72L109 68ZM237 40L296 39 350 73H238Z"/><path d="M159 32L143 77M229 33V79M296 32L318 80" stroke="#0b2037" stroke-width="9"/><path d="M80 82L489 101 381 103Z" fill="white" opacity=".85"/><path d="M170 163L146 83M229 82L235 160M365 87L367 154M40 145H510" stroke="#1a405b" fill="none" opacity=".43"/><path d="M29 106L87 111 78 98 32 92Z" fill="#f34446"/><path d="M451 102L523 113 491 124 472 120Z" fill="#f0fcff"/><path d="M533 124L499 130 501 154 536 157M32 153H518L504 173H43Z" fill="#10263a"/><path d="M175 157H361M33 159H63" stroke="#afc8de" stroke-width="4"/><path d="M167 94h20m70 1h20" stroke="#34516a" stroke-width="4" stroke-linecap="round"/><path d="M337 84Q339 62 363 75L371 85Z" fill="${color}" stroke="#26445e"/>${[
      118, 427,
    ]
      .map(
        (x) =>
          `<g transform="translate(${x} 154)"><path d="M-49 11A50 50 0 0 1 49 11" stroke="#142b40" stroke-width="9" fill="#0a1727"/><circle r="43" fill="#0c1827"/><circle r="31" fill="#b8cede"/><circle r="26" fill="#20374c"/>${Array.from(
            {
              length: 8,
            },
            (_, i) =>
              '<path d="M-4 0L-7 -27H1L5 0Z" fill="#c7dbea" transform="rotate(' +
              i * 45 +
              ')"/>',
          ).join(
            "",
          )}<circle r="8" fill="#526982" stroke="#e5edf4" stroke-width="3"/></g>`,
      )
      .join("")}</svg>`;
  }
  const names = [
      "",
      "Sign in",
      "Trade-in dashboard",
      "Customer & vehicle",
      "Application queue",
      "Vehicle inspection",
      "Valuation engine",
      "Manager approval",
      "Upgrade comparison",
      "Customer offer",
      "Customer decision",
    ],
    steps = [
      "",
      "",
      "",
      "Registered",
      "Draft",
      "Inspection",
      "Valuation",
      "Approval",
      "Upgrade",
      "Prepare offer",
      "Awaiting decision",
    ],
    roles = [
      "Sales consultant",
      "Branch manager",
      "Inspector",
      "Inspection supervisor",
      "Finance officer",
      "Inventory manager",
      "Operations lead",
      "Tenant administrator",
      "Auditor",
      "Data owner",
      "Billing operator",
      "Platform operator",
    ],
    parts = [
      "A. Exterior body & paint",
      "B. Glass, lights & mirrors",
      "C. Interior & trim",
      "D. Controls & infotainment",
      "E. Engine & powertrain",
      "F. Transmission & clutch",
      "G. Suspension & steering",
      "H. Tyres & wheels",
      "I. Brakes & safety systems",
      "J. Road test & fluids",
    ],
    grades = ["", "Good", "Minor wear", "Repair required", "Not applicable"],
    costs = [
      [0, 0, 375, 1000, 0],
      [0, 0, 375, 1000, 0],
      [0, 0, 250, 500, 0],
      [0, 0, 250, 500, 0],
      [0, 0, 300, 700, 0],
      [0, 0, 300, 700, 0],
      [0, 0, 300, 600, 0],
      [0, 0, 300, 750, 0],
      [0, 0, 300, 750, 0],
      [0, 0, 300, 500, 0],
    ],
    stock = [
      ["Škoda Kodiaq", "2026 · Selection · 7 seats", 145000, 5000, "#8db8c1"],
      ["Škoda Karoq", "2026 · Sportline · 5 seats", 119000, 3000, "#abc3ec"],
      ["Škoda Octavia", "2026 · Style · 5 seats", 99000, 2500, "#d9dfe6"],
    ],
    models = [
      "Volkswagen Tiguan",
      "Škoda Kodiaq",
      "Audi Q5",
      "Toyota RAV4",
      "Nissan X-Trail",
      "Škoda Octavia",
    ],
    prices = [85000, 83000, 111000, 88000, 69000, 59000];
  let page = 1,
    role = 0,
    db = [],
    c = null,
    idx = 0,
    filter = "",
    q = "",
    photos = [],
    chosen = 0,
    timer,
    storage = true,
    activeForm = false;
  const key = "FLUX_NEXT_56_V1",
    today = () => new Date().toISOString().slice(0, 10),
    status = (x) =>
      x.decision || (x.counter && x.step === 7 ? "Negotiation" : steps[x.step]),
    id = (x) => "TR-" + x.id,
    offerId = (x) =>
      "OF-" + x.id + "-" + String(x.offers.length).padStart(2, "0"),
    last = (x) => x.offers[x.offers.length - 1],
    opt = (a, v) =>
      a
        .map(
          (x, i) =>
            '<option value="' +
            i +
            '" ' +
            (+v === i ? "selected" : "") +
            ">" +
            esc(x) +
            "</option>",
        )
        .join(""),
    btn = (t, js, cl = "") =>
      '<button type=button class="' +
      cl +
      '" data-action="' +
      js +
      '">' +
      t +
      "</button>",
    next = (t) =>
      "<div class=actions><button class=primary>" + t + " →</button></div>",
    line = (l, r) =>
      "<article><span>" + l + "</span><b>" + r + "</b></article>",
    pill = (x) =>
      '<span class="pill ' +
      (x.decision === "Accepted"
        ? "green"
        : x.decision
          ? "red"
          : x.step === 7
            ? "amber"
            : "") +
      '">' +
      status(x) +
      "</span>";
  function calc(x) {
    return Math.max(0, x.base - x.deds.reduce((a, b) => a + b, 0) - x.margin);
  }
  function seed() {
    db = [5, 7, 9, 10, 6, 8, 4, 10, 10, 7, 10, 10].map((s, i) => {
      let j = i % 6,
        x = {
          id: 1042 - i,
          name: [
            "Sara Ali",
            "Omar Nasser",
            "Mariam Adel",
            "Ali Hassan",
            "Noor Ahmed",
            "Fahad Salem",
            "Reem Omar",
            "Zain Malik",
            "Dana Khalid",
            "Hamad Essa",
            "Amina Saad",
            "Yusuf Bashir",
          ][i],
          phone: "0000 " + (4300 + i),
          email: "",
          model: models[j],
          trim: "Comfort",
          year: 2022,
          km: 80000 - j * 3000,
          plate: "DEMO " + (710 + i),
          step: s,
          date: today(),
          ref: "Walk-in",
          notes: "",
          condition: [2, 2, 2, 0],
          accident: "None reported",
          service: "Complete",
          inspection: "Minor panel damage and interior wear. Check suspension.",
          photos: [],
          base: prices[j],
          deds: [3000, 2000, 1000, 2500, 0, 0],
          margin: 6500,
          offers: [],
          history: [],
          car: j % 3,
          discount: stock[j % 3][3],
          valid: 7,
        };
      if (s >= 8) {
        x.approved = calc(x);
        x.reason = "Reviewed against sample market reference.";
      }
      if (s === 10) {
        x.offers.push(snapshot(x));
        if (i !== 3) x.decision = i === 8 ? "Rejected" : "Accepted";
        x.feedback = i === 8 ? "Budget exceeded" : "In showroom";
      }
      return x;
    });
    c = db[0];
  }
  function snapshot(x) {
    return {
      car: x.car,
      price: stock[x.car][2],
      discount: x.discount,
      trade: x.approved,
      diff: stock[x.car][2] - x.discount - x.approved,
      created: Date.now(),
      until: Date.now() + x.valid * 86400000,
    };
  }
  function notify(t) {
    clearTimeout(timer);
    $("toast").textContent = t;
    timer = setTimeout(() => ($("toast").textContent = ""), 4500);
  }
  function login() {
    document.documentElement.dir = language === "Arabic" ? "rtl" : "ltr";
    document.documentElement.lang = language === "Arabic" ? "ar" : "en";
    paint({
      page,
      body: car("#84bde9"),
      role,
      roles,
      language,
      setLanguage,
      signIn,
    });
  }
  function val(k) {
    return $(k).value.trim();
  }
  const labels = [
    "Mileage",
    "Exterior",
    "Interior",
    "Mechanical",
    "Tyres & brakes",
    "Accident and service history",
  ];
  function breakdown(x) {
    return (
      line("Reference", money(x.base)) +
      labels.map((l, i) => line(l, "− " + money(x.deds[i]))).join("") +
      line("Dealer margin", "− " + money(x.margin)) +
      "<hr><small>Recommended trade-in</small><b class=big>" +
      money(calc(x)) +
      "</b>"
    );
  }
  function fmt(t) {
    return new Date(t).toLocaleString("en-GB", {
      timeZone: "Asia/Qatar",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  const guidance = [
    [
      "Start in the preferred language before entering the dealership identity flow.",
      "Select organization and language. Authentication method comes from the organization. Complete the verification challenge through the identity provider.",
      "Cancel returns to the start. Continue only after verification. On success load the workspace selector UI02.",
      "An expired challenge followed by a valid one produces a single current session and no private values in the URL.",
    ],
    [
      "Choose the scope for this session after sign-in or a workspace change.",
      "Choose tenant, then branch and brand. Limit each list to active grants. Display the role as derived from membership.",
      "Clear dependent selections whenever a parent changes. Confirm unsaved work before switching and load the permitted home.",
      "Switching from sales to a different branch removes prior search results, counts, recent records and preview links.",
    ],
    [
      "Find a service interruption without opening dealership records.",
      "Filter by service, time and severity. Show the latest sample, delayed jobs, unresolved incidents and last verified recovery exercise.",
      "Select a count to open the matching incidents in UI48 or inspect a failed worker in UI04. Preserve the time window on return.",
      "Disconnect monitoring. The last result becomes visibly stale and a missing count never appears as a healthy zero.",
    ],
    [
      "Determine whether a failed job can be safely retried.",
      "Search by safe correlation reference. Expand attempts in order with operation, status, timestamp and acknowledgement. Hide request bodies.",
      "Inspect the last confirmed checkpoint. For uncertain deliveries send a reconciliation task to operations. No direct replay from diagnostics.",
      "A repeated delivery with one acknowledgement appears as one business operation with separate attempts.",
    ],
    [
      "Locate a dealership for platform support.",
      "Filter by tenant code, display name and lifecycle status. Return only operational metadata and permitted aggregate branch counts.",
      "Choose the row to inspect UI06. Keep archived records read only. Return restores the original filter and page.",
      "Opening an archived entry never grants a branch session or access to its trade-ins.",
    ],
    [
      "Review the operational impact of changing dealership access.",
      "Keep tenant code fixed. Collect proposed status, effective time and reason. Show affected subscriptions, branches and pending work.",
      "Compare old and proposed status. Require a separate decision before suspension. A tenant administrator sees only the permitted summary.",
      "A cancelled or unapproved suspension preserves the active status. A confirmed suspension retains authorized billing recovery.",
    ],
    [
      "Explain plan access before requesting a renewal.",
      "Select the active subscription period. Display plan, usage unit, posted usage, open holds, entitlement and renewal date from one cutoff.",
      "Expand usage to separate reserved from consumed units. Review renewal impact before confirmation. Route a contested charge to UI08.",
      "When a hold becomes consumption the same unit is counted once. A failed renewal displays its actual state.",
    ],
    [
      "Reconcile a billing discrepancy without initiating a second collection.",
      "Select account, period, currency and invoice. Compare billed lines, receipt, refund, credit notes and linked ledger entries separately.",
      "Open a mismatch, inspect provider evidence and assign review. The billing operator records disposition. The tenant sees only its own statement.",
      "A duplicate receipt leaves net cash unchanged. A pending refund remains separate from confirmed refunds.",
    ],
    [
      "Maintain the branch list before assigning staff and campaigns.",
      "Filter by operating status. Edit display name, local time zone and status. Show assigned staff, brands and open cases before deactivation.",
      "Review dependencies. Reassign outstanding work, obtain confirmation and refresh active branch choices in UI02.",
      "With an open assignment, disabling the branch fails without changing its existing membership.",
    ],
    [
      "Restrict dealership inventory and users to authorized brands.",
      "Select branch first, then one of its permitted brands. Set grant recipient and effective window. Show campaigns dependent on the grant.",
      "Preview gained and removed access. Save the assignment and recheck the affected workspace on its next request.",
      "Removing a brand invalidates an existing deep link and removes its vehicles from search results.",
    ],
    [
      "Invite a verified staff identity to the correct organization.",
      "Look up the provider identity and select membership scope. Check issuer and subject before invitation. Show pending and active states separately.",
      "Preview the scoped invitation, confirm once and open UI12. Keep delivery simulated in rehearsal.",
      "Two people sharing an email remain distinct. A repeat request for the same membership returns its pending status.",
    ],
    [
      "Investigate a staff membership or terminate active sessions.",
      "Select a staff reference and tenant. Show membership status, last activity and masked session references. Choose target sessions and enter a reason.",
      "List affected devices in the confirmation. On acknowledgement refresh active counts and preserve the audit reference.",
      "The selected session loses access on its next request while unrelated sessions retain their original access.",
    ],
    [
      "Propose a role change without widening record scope.",
      "Select a role, compare current and proposed actions by module and flag conflicts between pricing, approval and administration.",
      "Review additions and removals, provide rationale and send for independent review. Continue to UI14 for resource limits.",
      "A pending proposal changes no current permission. Rejection retains the earlier role and its audit history.",
    ],
    [
      "Define where a role applies and how much credit it can authorize.",
      "Choose member, branch, brand, assigned resource, QAR ceiling, start and expiry. Distinguish an unset limit from an explicit zero.",
      "Show overlapping grants and submit for independent review. Require a valid approved limit at the instant of a credit decision.",
      "At the approved ceiling a qualified reviewer may act. Above it or after expiry, route to another eligible reviewer.",
    ],
    [
      "Identify blocked work and recent outcomes for the active branch.",
      "Choose period, campaign and permitted owner. Show the cutoff, counts of distinct cases and active filters above the charts.",
      "Open a stage to view its filtered queue in UI23. Users restricted to their own work receive scoped totals.",
      "A case with three offer versions counts once. The card total matches the filtered list at the same cutoff.",
    ],
    [
      "Explain conversion and elapsed time for a comparable cohort.",
      "Choose eligibility window and branch. Show eligible cases, finalized exchanges, missing timestamps and the definition of first written offer.",
      "Expand exclusions and compare periods of equal definition. Open UI49 for an authorized report.",
      "A declined case remains in its eligible denominator. Missing quote times are counted separately and excluded from the median.",
    ],
    [
      "Find an existing customer before registration.",
      "Search by permitted reference or normalized contact. Use masked result rows with ownership context and avoid a full customer directory by default.",
      "Select a matching row to open UI18. If none is available, begin registration with authorized input only.",
      "A shared contact returns distinct permitted candidates. No cross-branch hint appears if another record is inaccessible.",
    ],
    [
      "Record identity, contact preferences and ownership independently.",
      "Require a display name. Validate contact by channel. Record purpose, effective time, supporting evidence and explicit preference for each channel.",
      "Save the profile, review suspected duplicates and link a vehicle through UI19. Do not infer marketing consent from a sale.",
      "Withdrawing promotion leaves the operational case intact and prevents the next affected marketing dispatch.",
    ],
    [
      "Resolve the vehicle before creating or changing an ownership link.",
      "Normalize the vehicle identifier. Show masked key, make, model, year, trim and authorized ownership period. Require supporting proof for a changed link.",
      "Open UI20 to verify the candidate. If a different active owner is recorded, request review before changing the link.",
      "A repeated normalized key finds the existing vehicle and creates no duplicate ownership period.",
    ],
    [
      "Verify vehicle specification and the current case disclosures.",
      "Require make, model, year, trim and whole kilometres. Record service and accident history separately. Keep mileage and disclosures on the case.",
      "Sales maintains the link. The inspector verifies assigned vehicle evidence. If the model changes, clear incompatible trim and recheck eligibility.",
      "Saving zero kilometres preserves zero. An unknown accident history remains visible for review and never becomes a negative answer.",
    ],
    [
      "Find the exact campaign version used by the branch.",
      "Filter by branch, brand, effective dates and state. Display version, policy reference and checklist beside each campaign.",
      "Inspect a published version read only. Start a new draft in UI22 for changes. Keep existing case links intact.",
      "Two versions with the same campaign code display distinct validity and policy references.",
    ],
    [
      "Test campaign eligibility before publishing a revision.",
      "Set dates, permitted branches, brands, models, trims, year range, bonus, caps and discount compatibility. Require an approved policy.",
      "Preview matching and excluded examples with reasons. Publish only after the required review. Preserve the earlier version.",
      "A 2021 to 2025 example accepts both endpoints and excludes 2020 and 2026. Reversed dates prevent preview.",
    ],
    [
      "Pick up assigned work or resume a draft.",
      "Filter by stage, age, campaign and owner. Distinguish a draft from a submitted case. Show the next required role on each row.",
      "Sales may start UI24. Others open only their assigned stage. Resume the latest confirmed draft after interruption.",
      "An inspector can open an assigned inspection but cannot create a new application from the queue or its route.",
    ],
    [
      "Open one active application for an eligible vehicle and campaign.",
      "Require a verified customer and vehicle, ownership, campaign, mileage and disclosures. Derive branch and owner from current scope.",
      "Save draft or submit. Recheck eligibility and active duplicates. On confirmation display the case reference and assign inspection in UI25.",
      "Submit the same vehicle twice concurrently. Exactly one case enters inspection and the second user receives a safe recovery option.",
    ],
    [
      "Collect the required evidence before signing.",
      "Use the active checklist. Bind each image to the case, item, view and capture time. Show queued, scanning, confirmed and retake states.",
      "Allow camera or file picker. Replace one image at a time. Send permitted omissions to a supervisor and continue to UI26.",
      "Deny camera permission and upload from files. A failed right-side view leaves every confirmed view intact.",
    ],
    [
      "Resolve inconsistent evidence before the inspector signs.",
      "Compare both versions of each conflict. Require reviewer decision, reason and any supporting evidence. Show unmet mandatory items first.",
      "Supervisor resolves exceptions independently. The inspector reviews the resulting checklist and signs the current snapshot.",
      "A new image added during review invalidates the outdated sign action. Reopen the current checklist before signing.",
    ],
    [
      "Inspect an optional machine suggestion alongside its evidence.",
      "Select a view to see the original image, proposed location, model version and confidence if available. Keep unreviewed suggestions distinct.",
      "Open UI28 for a human decision or continue manually in UI25. Never require a successful inference to complete manual capture.",
      "Timeout keeps the original image and adds no confirmed finding or monetary adjustment.",
    ],
    [
      "Decide whether a suggestion belongs in the inspection.",
      "Select accept, correct, reject or defer. Capture the corrected item and reason when appropriate. Show the original proposal read only.",
      "Link accepted evidence to an existing finding where possible. Send unresolved conflicts to UI26 and preserve the earlier suggestion.",
      "Rejecting a suggested dent leaves the financial worksheet unchanged and records the reviewer and reason.",
    ],
    [
      "Select a permitted comparable for the inspected vehicle.",
      "Require source, permission, comparable trim, reference date and positive QAR amount. Show the freshness limit from the active policy.",
      "Compare vehicle and reference side by side. Pass the approved source and date to UI30. Replace stale evidence before proceeding.",
      "A correct model with a different trim cannot be used without a documented permitted match.",
    ],
    [
      "Explain and submit the calculated trade credit.",
      "Display base, basis, rule, rate, signed impact and finding link per line. Show the proposed total as a computed value.",
      "Expand a deduction to view evidence. Recalculate after corrections and submit the current snapshot to UI31 for review.",
      "Two images showing one dent create one deduction. The displayed adjustments reconcile to the proposed amount.",
    ],
    [
      "Route a valuation to an independent reviewer.",
      "Filter pending tasks by age, branch, credit range and delegation expiry. Show the proposer, required authority and blocked reason.",
      "A manager opens UI32 after a fresh eligibility check. An inspector can monitor their own submission only.",
      "If the assigned manager loses authority while the queue is open, the task remains pending for reassignment.",
    ],
    [
      "Decide on a proposed credit with a traceable explanation.",
      "Show original valuation, override delta, resulting credit, delegation ceiling and evidence. Require a reason for changes, return or rejection.",
      "Confirm the exact amount and revision. Approve to authorize credit, return to UI30 for correction or reject with recorded reason.",
      "A manager who proposed the value cannot approve it using a second role. A second decision on a closed task fails.",
    ],
    [
      "Find a replacement unit that is still available.",
      "Filter by branch, model, trim, year, availability and price range. Show stock code, verified price and last confirmation time.",
      "Sales adds a candidate to UI35. Inventory checks availability and opens UI34 to reserve the selected unit.",
      "An unavailable unit may show its changed status but cannot be selected as active stock.",
    ],
    [
      "Place a time-limited hold against a specific case.",
      "Verify the unit, case, branch, current price and server expiry. Make the remaining hold time visible with an absolute end time.",
      "Inventory confirms one hold. Return its reference to the case. Refresh status after reconnect and release invalidated holds through workflow.",
      "Two simultaneous requests for the last unit produce one confirmed hold. The losing case retains its shortlist.",
    ],
    [
      "Build a shortlist from confirmed stock and campaign rules.",
      "Set budget, model, trim and availability filters. Explain why each candidate qualifies and show price freshness.",
      "Select candidates, remove an option or clear filters. Open UI36 with the selected units and common case reference.",
      "A unit withdrawn while shortlisted is visibly unavailable and excluded from the active comparison.",
    ],
    [
      "Choose a replacement using comparable amounts.",
      "Align unit price, approved credit, eligible bonus, compatible discount and estimated cash difference. Label unverified values explicitly.",
      "Select one candidate, obtain or refresh its UI34 hold, then check settlement in UI37. Retain other candidates for return.",
      "A changed incentive invalidates the old difference and requires review before a new offer is prepared.",
    ],
    [
      "Confirm outstanding debt separately from the vehicle valuation.",
      "Record verified payoff, supporting reference, validity and review status. Show credit less settlement with a separate shortfall line.",
      "Finance records the resolution or keeps the case on hold. Sales sees only authorized totals and next action.",
      "A payoff of 65,000 against 59,800 shows a 5,200 shortfall once. No amount is silently transferred to financing.",
    ],
    [
      "Build an illustrative repayment schedule from verified terms.",
      "Require a nonnegative deposit within the payable amount, charges, duration in whole months and approved calculation terms.",
      "Recompute principal and total due, show every due amount and reconcile the final payment. Changing terms invalidates the earlier schedule.",
      "With zero charges and a 35,500 principal over 24 months, the final payment is 1,479.09 after 23 payments of 1,479.17.",
    ],
    [
      "Prepare equivalent English and Arabic customer copies.",
      "Show replacement price, incentives, credit, fees, payoff, expiry and terms from one revision. Confirm the hold and finance clearance.",
      "Compare both previews in UI45. Regenerate mismatches from the same approved version. Post and confirm handoff separately in UI46.",
      "Changing only the expiry in one copy prevents issue. Neither preview reveals internal costs or decision notes.",
    ],
    [
      "Record a response to the active issued revision.",
      "Require the confirmed handoff, revision, outcome, actor and time. Capture a reason for cancellation and evidence of acceptance.",
      "Accept to open UI41, decline to close this offer or request revised terms through UI39. Keep the previous revision visible in history.",
      "An attempted acceptance of an earlier revision leaves the current offer unchanged and records the failed attempt.",
    ],
    [
      "Close the exchange after evidence is complete.",
      "Check live acceptance, stock status, transfer reference, applicable settlement clearance, proof and handover time against one case.",
      "Operations reviews the completion summary and confirms once. Show the final reference and lock the record against ordinary edits.",
      "A double click produces one delivery. A proof file from another case cannot complete the checklist.",
    ],
    [
      "Measure realized margin after resale.",
      "Collect verified sale proceeds, acquisition, repair, holding and selling costs. Distinguish a confirmed zero from a missing cost.",
      "Save pending costs for review. Calculate proceeds less all confirmed costs after resale and link the result to UI49.",
      "A sold vehicle with unknown repair costs remains pending. A documented zero repair cost allows completion.",
    ],
    [
      "Locate the last confirmed step of an exchange.",
      "Show ordered events with step, owner, attempt time, result, safe reference and current revision. Separate business events from retries.",
      "Open the last successful record or the outstanding task. Route recoverable failures to UI44. Keep completed events immutable.",
      "A second worker attempt appears under the original step without creating a new business milestone.",
    ],
    [
      "Recover a stalled case without repeating completed operations.",
      "Identify the failed step, prior acknowledgements, current stock status and permitted recovery. Require an operator reason.",
      "Check the external outcome, then request a replacement hold or resume the confirmed step. Route reversals to separate review.",
      "An uncertain handoff cannot trigger another dispatch. A replacement reservation invalidates the old offer terms.",
    ],
    [
      "Inspect evidence and offer documents by revision.",
      "Filter by type, language, version and scan state. Pair Arabic and English by posting reference. Mark superseded copies clearly.",
      "Preview approved files only. Recheck access when opening or downloading and request a new authorized link if needed.",
      "A file whose access expires while the list is open cannot be downloaded from the stale link.",
    ],
    [
      "Record posting separately from customer handoff.",
      "Verify approved revision, document pair, channel, actor, time and rehearsal flag. Display the posting reference after confirmation.",
      "Confirm posting once. Record delivery evidence separately. Rehearsal records stay visibly simulated and cannot support live acceptance.",
      "A generated document without confirmed handoff never changes the case to Offer sent. Repeat posting returns the original reference.",
    ],
    [
      "Return to assigned work without exposing message content.",
      "Filter personal tasks by unread state, urgency and due time. Show a safe summary and the task owner. Avoid customer details in alerts.",
      "Open the authorized destination after a fresh check. Marking a message read does not complete the business task.",
      "If assignment changes after notification, the old recipient cannot open the protected record.",
    ],
    [
      "Coordinate response to an operational incident.",
      "Filter by severity, owner, service and state. Show first occurrence, latest occurrence and linked attempts without sensitive payloads.",
      "Acknowledge, assign investigation, record corrective evidence and resolve only after verification. Reopen on recurrence when policy permits.",
      "An acknowledged job failure remains in unresolved counts until the correction is confirmed.",
    ],
    [
      "Review performance before exporting a scoped report.",
      "Choose period, branch, campaign, owner and measure. Show cutoff, unique counts, exclusions and denominator for each rate.",
      "Preview the authorized rows and field list. With a separate export grant, queue a snapshot and open UI50.",
      "A revised offer does not duplicate the underlying eligible case. A zero denominator displays unavailable.",
    ],
    [
      "Find a completed export and check its validity.",
      "Filter by requester, report type, period and state. Display generation cutoff, expiry, file status and allowed scope.",
      "Open status for pending work. Download only after a fresh authorization check or request regeneration with current filters.",
      "A manager transferred to a new branch cannot retrieve a prior branch export through its old link.",
    ],
    [
      "Trace a decision without revealing protected data.",
      "Search by case, operation, actor or date. Display safe before and after values, reason, time and correlation reference.",
      "Inspect related events in order. Request a linked correction through the owning process. Do not offer inline editing.",
      "A viewer sees a masked contact change and the actor but cannot recover original contact data or raw requests.",
    ],
    [
      "Evaluate a retention request and current communication rights.",
      "Select subject, purpose, channel, effective date, applicable rule and hold reason. Distinguish a withdrawal from disposal eligibility.",
      "Record withdrawal immediately for affected communication. Check holds separately and send authorized disposal for controlled processing.",
      "A held record is retained while queued promotion is suppressed. Both decisions remain independently traceable.",
    ],
    [
      "Compare the policy in force with a proposed revision.",
      "Choose policy family, scope and effective date. Show field differences, affected campaigns and dependent approvals.",
      "Save a draft and request independent review. Activate prospectively and preserve prior rules for historical records.",
      "Reopening an old quotation after activation shows the original calculation and rule version.",
    ],
    [
      "Review translated templates with realistic sample values.",
      "Choose purpose, locale, channel and effective window. Validate approved placeholders and compare both rendered variants.",
      "Preview with synthetic data, resolve untranslated or missing fields and submit the pair for approval. Do not send during preview.",
      "A missing amount placeholder in Arabic blocks publication while preserving the English draft.",
    ],
    [
      "Validate an approved source file before any import.",
      "Select source, mapping version, encoding and file. Require source record ID and revision. Show a masked sample and missing headers.",
      "Run validation only. Keep business data unchanged and open batch results in UI56. Replace invalid files with a new tracked attempt.",
      "An unsupported header produces a field-level correction message and zero applied rows.",
    ],
    [
      "Reconcile each source row and authorize safe application.",
      "Compare input, accepted, duplicate, rejected and quarantined counts. Show source revision, reason and next action for each exception.",
      "Resolve conflicts, revalidate corrected rows and apply eligible results once after review. Retain the original batch evidence.",
      "Reprocessing the same batch creates no duplicate business record. Unbalanced counts block application.",
    ],
  ];
  const sample =
      'source_id,revision,model,price_qar\nST-1001,1,Tiguan,120000\nST-1002,2,"Q5, Sport",155000.50',
    mixed =
      sample +
      "\nST-1001,1,Tiguan,120000\nST-1003,0,Octavia,80000\nST-1004,2,Kodiaq,-100\nST-1005,1,=invalid,90000";
  const profiles = [
      ["source_id", "revision", "model", "price_qar"],
      ["stock_ref", "rev", "vehicle", "qar"],
    ],
    csvLabels = ["Source ID", "Revision", "Model", "Price"];
  function parse(s) {
    if (s.includes("\0"))
      throw Error("Invalid encoding or binary data. Use UTF-8.");
    let out = [],
      row = [],
      field = "",
      quoted = false,
      closed = false;
    s = s.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    if (!s.endsWith("\n")) s += "\n";
    for (let i = 0; i < s.length; i++) {
      let c = s[i];
      if (quoted) {
        if (c === '"') {
          if (s[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            quoted = false;
            closed = true;
          }
        } else field += c;
        continue;
      }
      if (c === "," || c === "\n") {
        row.push(field.trim());
        field = "";
        closed = false;
        if (row.length > 32) throw Error("Too many columns.");
        if (c === "\n") {
          out.push(row);
          row = [];
          if (out.length > 2001) throw Error("Over 2,000 data rows.");
        }
        continue;
      }
      if (closed || (c === '"' && field))
        throw Error("Invalid quotes at record " + (out.length + 1));
      if (c === '"') quoted = true;
      else field += c;
    }
    if (quoted)
      throw Error("Unclosed quoted field at record " + (out.length + 1));
    if (out.length < 2)
      throw Error("Include a header and at least one data record.");
    return out;
  }
  function analyze(s, v) {
    let [h, ...data] = parse(s),
      p = profiles[v],
      missing = p.filter((k) => !h.includes(k)),
      extra = h.flatMap((k, i) => (p.includes(k) ? [] : [i + 1]));
    if (new Set(h).size !== h.length)
      throw Error("Duplicate header. Use each column once.");
    if (extra.length || missing.length)
      throw Error(
        [
          extra.length ? "Unsupported column " + extra.join(", ") : "",
          missing.length ? "Required header " + missing.join(", ") : "",
        ]
          .filter(Boolean)
          .join(" · "),
      );
    let seen = new Map(),
      order = p.map((k) => h.indexOf(k));
    let items = data.map((r, i) => {
      let [id, rev, model, price] = order.map((n) => r[n] || ""),
        key = id + "|" + rev,
        kind = "Accepted",
        reason = "";
      if (r.length !== 4) reason = "Check column count";
      else if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,49}$/.test(id))
        reason = "Fix source ID";
      else if (!/^[1-9][0-9]{0,8}$/.test(rev))
        reason = "Use a positive revision";
      else if (!model || model.length > 100) reason = "Fix model";
      else if (/^[=+@-]/.test(model)) {
        kind = "Quarantined";
        reason = "Check model prefix";
      } else if (!/^\d{1,9}(\.\d{1,2})?$/.test(price) || Number(price) <= 0)
        reason = "Fix positive QAR amount";
      else if (seen.has(key)) {
        kind =
          seen.get(key) === JSON.stringify([model, price])
            ? "Duplicate"
            : "Quarantined";
        if (kind === "Quarantined") reason = "Conflicting revision";
      } else seen.set(key, JSON.stringify([model, price]));
      if (reason && kind === "Accepted") kind = "Rejected";
      return {
        no: i + 2,
        id: id.length > 3 ? "•••" + id.slice(-2) : "•••",
        rev: /^[1-9]\d{0,8}$/.test(rev) ? rev : "?",
        kind,
        reason,
      };
    });
    return {
      items,
      order,
    };
  }
  let batch = 0;
  const time = (t) =>
      new Date(t).toLocaleString("en-GB", {
        timeZone: "Asia/Qatar",
      }),
    days = (n) =>
      new Date(Date.now() + 86400000 * n).toISOString().slice(0, 10);
  const titles =
    "|Staff sign-in|Select workspace|Platform health|Worker diagnostics|Dealership directory|Tenant profile|Subscription and usage|Billing reconciliation|Branch directory|Brand scope and assignment|Staff directory|Membership and sessions|Roles and permissions|Scope and authority|Branch overview|Conversion review|Customer search|Customer profile|Vehicle registry|Vehicle details|Campaign directory|Campaign editor|Trade-in case queue|Trade-in application|Guided inspection|Inspection sign-off|AI damage suggestions|Human verification|Market references|Valuation worksheet|Approval inbox|Credit decision|Available stock|Stock reservation|Upgrade shortlist|Upgrade comparison|Loan settlement|Installment calculator|Customer offer|Customer response|Vehicle handover|Resale and profitability|Case timeline|Exception recovery|Document centre|Post and deliver|My inbox|Operational alerts|Performance reporting|Export history|Audit history|Consent and retention|Policy versions|Templates and settings|Controlled imports|Import reconciliation".split(
      "|",
    );
  const groups = [
    [1, "Access"],
    [3, "Platform and billing"],
    [9, "Organisation and access"],
    [15, "Branch performance"],
    [17, "Customers and vehicles"],
    [21, "Campaigns and cases"],
    [25, "Inspection and valuation"],
    [31, "Approval and stock"],
    [37, "Finance and offers"],
    [41, "Delivery and operations"],
    [47, "Activity and reports"],
    [51, "Governance and imports"],
  ];
  const code = (n) => "UI" + String(n).padStart(2, "0"),
    dateTime = () => fmt(Date.now()),
    cash = money,
    E = esc,
    V = val,
    option = (a, b) =>
      a
        .map(
          (t) =>
            "<option " + (t === b ? "selected" : "") + ">" + E(t) + "</option>",
        )
        .join(""),
    badge = (t, k = "") => '<span class="pill ' + k + '">' + E(t) + "</span>",
    note = (t) => "<div class=note>" + t + "</div>",
    card = (t, h, cl = "") =>
      '<section class="card ' +
      cl +
      '">' +
      (t ? "<h2>" + t + "</h2>" : "") +
      h +
      "</section>",
    grid = (...a) => "<div class=grid>" + a.join("") + "</div>",
    cmd = (...a) => "<div class=cmd>" + a.join("") + "</div>",
    fields = (...a) => "<div class=fields>" + a.join("") + "</div>",
    metric = (...a) =>
      "<div class=stats>" +
      a
        .map(
          ([k, v, t]) =>
            "<div class=kpi><span class=muted>" +
            k +
            "</span><b>" +
            v +
            "</b><small>" +
            (t || "") +
            "</small></div>",
        )
        .join("") +
      "</div>",
    F = (k, l, v = "", type = "text", attrs = "") =>
      "<label>" +
      l +
      '<input id="' +
      k +
      '" value="' +
      E(v) +
      '" type="' +
      type +
      '" ' +
      attrs +
      "></label>",
    N = (k, l, v = 0) => F(k, l, v, "number", "min=0 step=any"),
    S = (k, l, a, v) =>
      "<label>" +
      l +
      '<select id="' +
      k +
      '">' +
      option(a, v) +
      "</select></label>",
    T = (k, l, v = "", max = 2400) =>
      "<label>" +
      l +
      '<textarea id="' +
      k +
      '" maxlength=' +
      max +
      ">" +
      E(v) +
      "</textarea></label>",
    C = (k, l, v = false) =>
      '<label><input id="' +
      k +
      '" type=checkbox ' +
      (v ? "checked" : "") +
      ">" +
      l +
      "</label>",
    on = (k) => $(k).checked;
  let actions = [],
    after = [],
    root,
    w,
    tenant = 0,
    member = 0,
    campaign = -1,
    unit = 0,
    docIndex = -1,
    language = (() => {
      try {
        return localStorage.getItem("flux_demo_lang") || "English";
      } catch {
        return "English";
      }
    })(),
    pickPolicy = 0,
    upload = "",
    mapV = 0,
    loaded = null,
    preview = null,
    curCustomer = 0,
    curVehicle = 0,
    brand = "",
    draftPerson = false,
    draftCar = false,
    caseFilter = "",
    roleNames = roles,
    filters = {},
    navFold = false;
  function act(t, fn, cl = "", disabled = false) {
    let i = actions.push(fn) - 1;
    return (
      "<button type=button " +
      (disabled ? "disabled" : "") +
      ' class="' +
      cl +
      '" data-action="run(' +
      i +
      ')">' +
      t +
      "</button>"
    );
  }
  function showFieldError(err) {
    if (err.field && $(err.field)) {
      let label = $(err.field).closest("label") || $(err.field).parentElement;
      if (label) {
        let el = document.createElement("small");
        el.className = "field-error err";
        el.setAttribute("role", "alert");
        el.style.display = "block";
        el.style.marginTop = "4px";
        el.textContent = err.message;
        label.appendChild(el);
      }
      $(err.field).focus?.();
    }
    notify(err.message);
  }
  function run(i) {
    document.querySelectorAll(".field-error").forEach((el) => el.remove());
    try {
      let result = actions[i]();
      if (result && result.catch) result.catch(showFieldError);
    } catch (e) {
      showFieldError(e);
    }
  }
  const primary = (t, f, d = false) => act(t, f, "primary", d),
    link = (t, f) => act(t, f, "link"),
    to = (n, t, cl = "") => act(t || titles[n], () => go(n), cl),
    row = (l, r) => line(E(l), E(r)),
    check = (v, msg, field) => {
      if (!v) throw Object.assign(Error(msg), field ? { field } : {});
    },
    req = (k) => {
      let v = V(k);
      check(
        v,
        "Complete " +
          ($(k).parentElement.firstChild.textContent || "this field"),
        k,
      );
      return v;
    },
    amount = (k, min = 0, max = 1e9, whole = false) => {
      let v = Number(req(k));
      check(
        Number.isFinite(v) &&
          v >= min &&
          v <= max &&
          (!whole || Number.isInteger(v)),
        "Check " +
          $(k).parentElement.firstChild.textContent +
          " · " +
          min +
          " to " +
          max,
        k,
      );
      return v;
    },
    yes = (text) => check(confirm(text), "Cancelled"),
    round = (n) => Math.round(n * 100) / 100;
  function table(head, rows) {
    return (
      "<div class=scroll><table><thead><tr>" +
      head
        .split("|")
        .map((x) => "<th>" + x + "</th>")
        .join("") +
      "</tr></thead><tbody>" +
      rows
        .map(
          (r) =>
            "<tr>" +
            r.map((x) => "<td>" + (x ?? "—") + "</td>").join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table></div>" +
      (rows.length ? "" : "<p class=muted>No matching records.</p>")
    );
  }
  function searchable(h, r, k = "list", placeholder = "Filter records") {
    let old = filters[page + k] || "";
    after.push(() => filterRows(k));
    return (
      '<div class=cmd><input type=search aria-label="' +
      placeholder +
      '" placeholder="' +
      placeholder +
      '" id="' +
      k +
      'Query" value="' +
      E(old) +
      '" data-filter="filterRows(\'' +
      k +
      "')\">" +
      act("Clear", () => {
        $(k + "Query").value = "";
        filterRows(k);
      }) +
      '<small id="' +
      k +
      'Count"></small></div><div id="' +
      k +
      'Rows">' +
      table(h, r) +
      "</div>"
    );
  }
  function filterRows(k) {
    if (!$(k + "Query")) return;
    let term = V(k + "Query").toLowerCase(),
      total = 0;
    filters[page + k] = term;
    $(k + "Rows")
      .querySelectorAll("tbody tr")
      .forEach((r) => {
        r.hidden = !r.textContent.toLowerCase().includes(term);
        if (!r.hidden) total++;
      });
    $(k + "Count").textContent = total + " matches";
  }
  function modal(t, h) {
    $("pop").innerHTML =
      "<h2>" + E(t) + "</h2>" + h + cmd(act("Close", () => $("pop").close()));
    $("pop").showModal();
  }
  function initial() {
    seed();
    let people = db.map((x, i) => ({
        name: x.name,
        phone: x.phone,
        email: "",
        sms: false,
        mail: false,
        hold: i === 0 ? "Open dispute" : "",
        due: i % 2 ? "2026-11-30" : "2028-01-01",
      })),
      vehicles = db.map((x, i) => ({
        owner: i,
        model: x.model,
        trim: x.trim,
        plate: x.plate,
        year: x.year,
        km: x.km,
        accident: x.accident,
        service: x.service,
      }));
    db.forEach((x, i) => {
      x.person = x.vehicle = i;
      x.owner = i % 2 ? "Omar" : "Sara";
      x.campaign = "Winter upgrade v1";
      x.bonus = 0;
      x.stage = {
        4: 24,
        5: 25,
        6: 30,
        7: 32,
        8: 33,
        9: 39,
        10: 40,
      }[x.step];
      x.stamp = Date.now() - i * 86400000;
      x.date = new Date(x.stamp).toISOString().slice(0, 10);
      x.history = [x.date + " · Application registered"];
      x.short = [0, 1, 2];
      if (x.stage >= 30) x.signed = true;
      if (x.stage >= 39) {
        x.plan = {
          deposit: 0,
          fees: 0,
          months: 0,
          interest: 0,
        };
        x.hold = {
          unit: x.car,
          until: Date.now() + 86400000,
          ref: "R-" + x.id,
        };
        x.payoff = 0;
      }
      if (x.stage === 40) {
        Object.assign(last(x), {
          post: true,
          sent: true,
          terms: x.plan,
          ref: "H-" + x.id,
        });
        if (x.decision === "Accepted") x.stage = 41;
        if (i === 10 || i === 11) {
          x.completed = "EX-" + x.id;
          x.stage = 42;
        }
        if (i === 11)
          x.resale = {
            sale: 65000,
            cost: 4500,
            profit: 65000 - 4500 - x.approved,
          };
      }
    });
    let batchRows = analyze(mixed, 0).items;
    [26, 27, 28, 29, 34, 35, 36, 37, 38, 46].forEach((stage, i) => {
      let index = people.length,
        model = models[i % 6],
        name = [
          "Hessa Jaber",
          "Jassim Adel",
          "Sami Omar",
          "Aisha Noor",
          "Lisa Roy",
          "Lina Amir",
          "Ibrahim Saad",
          "Dana Sami",
          "Sana Ali",
          "Hana Salem",
        ][i],
        plate = "TEST " + (200 + i),
        phone = "00002" + (300 + i);
      let t = {
        model,
        trim: "Comfort",
        year: 2022,
        km: 80000,
        plate,
        owner: index,
        accident: "None reported",
        service: "Complete",
        proof: "DEMO",
      };
      people.push({
        name,
        phone,
        email: "",
        sms: false,
        mail: false,
        hold: "",
        due: days(60),
      });
      vehicles.push(t);
      let x = {
        ...db[0],
        ...t,
        id: 1030 - i,
        owner: "Sara",
        stage,
        person: index,
        vehicle: index,
        name,
        phone,
        short: [0, 1, 2],
        car: 0,
        discount: 5000,
        offers: [],
        history: ["Sample application · " + titles[stage]],
        photos: [],
        base: prices[i % 6],
        stamp: Date.now() - i * 86400000,
        date: days(-i),
        signed: stage > 26,
        suggestion: {
          view: "Front",
          text: "Front bumper · surface scratch",
          score: "82% · demo",
        },
      };
      if (stage >= 34) x.approved = calc(x);
      if (stage >= 37) {
        x.car = i % 3;
        x.discount = stock[x.car][3];
        x.hold = {
          unit: x.car,
          until: Date.now() + 86400000,
          ref: "R-" + x.id,
        };
        x.payoff = 0;
        x.plan = {
          deposit: 0,
          fees: 0,
          months: 0,
          interest: 0,
        };
      }
      if (stage === 46) x.offers = [snapshot(x)];
      db.push(x);
    });
    return {
      people,
      vehicles,
      cases: db,
      selected: 0,
      staff: [
        {
          name: "Sara",
          role: "Sales consultant",
          state: "Active",
          sessions: ["Chrome ••27", "Mobile ••08"],
        },
        {
          name: "Omar",
          role: "Branch manager",
          state: "Active",
          sessions: ["Chrome ••16"],
        },
      ],
      limit: 150000,
      brand: "Škoda",
      campaigns: [
        {
          name: "Winter upgrade",
          v: 1,
          from: "2025-01-01",
          end: "2030-12-31",
          min: 2000,
          max: 2027,
          bonus: 0,
          model: "All",
          state: "Published",
          stack: "Yes",
        },
      ],
      stock: stock.map((x, i) => ({
        code: "SK-10" + i,
        model: x[0],
        price: x[2],
        discount: x[3],
        desc: x[1],
        color: x[4],
        qty: 10,
      })),
      logs: [],
      tasks: [],
      exports: [
        {
          ref: "REP-1",
          at: Date.now(),
          state: "Ready",
          rows: [["Case", "Stage"], ...db.map((x) => [id(x), titles[x.stage]])],
        },
      ],
      batches: [
        {
          ref: "IMP-1",
          items: batchRows,
          records: parse(mixed).slice(1),
          stage: "Validated",
          by: 6,
          applied: 0,
          time: dateTime(),
        },
      ],
      rules: [],
      templates: [],
      incidents: [
        {
          name: "Document worker timeout",
          service: "Delivery",
          state: "Open",
          severity: "High",
          owner: "Operations",
          ref: "JOB-812",
          time: dateTime(),
        },
      ],
      attempts: ["Queued", "Timed out · acknowledgement unknown"],
      plan: "Pilot",
      usage: 82,
      renew: "2027-01-31",
      invoice: "Disputed",
      branch: "Doha showroom",
      active: true,
      grants: [],
      roles: [],
      policy: 7,
      settings: {},
      read: [],
    };
  }
  function init() {
    let data = initial();
    root = {
      orgs: [
        {
          name: "Gulf Auto",
          code: "QA-01",
          status: "Active",
          branches: [data],
        },
        {
          name: "Harbour Motors",
          code: "QA-02",
          status: "Active",
          branches: [empty("Lusail showroom")],
        },
      ],
      oi: 0,
      bi: 0,
    };
    bind();
  }
  function empty(name, tz = "Asia/Qatar", brandName = "Škoda") {
    let keep = db,
      old = c,
      x = initial();
    db = keep;
    c = old;
    Object.assign(x, {
      branch: name,
      tz,
      brand: brandName,
      staff: [],
      grants: [],
      cases: [],
      people: [],
      vehicles: [],
      batches: [],
      exports: [],
      selected: 0,
      incidents: [],
      attempts: [],
      usage: 0,
    });
    return x;
  }
  const org = () => root.orgs[root.oi],
    log = (event, scope = c, meta = {}) => {
      let item = {
        ref: "EV-" + (w.logs.length + 1),
        time: dateTime(),
        actor: roles[role],
        event,
        before: meta.before ?? "—",
        after: meta.after ?? "—",
        reason: meta.reason ?? "—",
        case: scope ? id(scope) : "—",
        ui: code(page),
      };
      w.logs.unshift(item);
      if (scope)
        scope.history.push(
          item.time +
            " · " +
            item.actor +
            " · " +
            event +
            (meta.reason ? " · " + meta.reason : ""),
        );
    };
  function bind() {
    w = org().branches[root.bi];
    db = w.cases;
    c = db[w.selected] || db[0];
    tenant = root.oi;
    member = 0;
    campaign = -1;
    unit = c?.car ?? 0;
    batch = 0;
    curCustomer = c?.person || 0;
    curVehicle = c?.vehicle || 0;
    draftPerson = draftCar = false;
    docIndex = -1;
    filters = {};
    upload = "";
    loaded = null;
    preview = null;
    brand = w.brand;
    caseFilter = "";
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(root));
      storage = true;
    } catch (e) {
      storage = false;
      notify(
        "Storage full or unavailable. Current changes are in memory only.",
      );
    }
  }
  try {
    root = JSON.parse(localStorage.getItem(key));
    bind();
  } catch (e) {
    init();
  }
  function done(event, n = page, scope = null, meta = {}) {
    log(event, scope, meta);
    save();
    go(n);
    if (storage) notify(event);
  }
  function advance(n, event, meta = {}) {
    c.stage = n;
    done(event, n, c, meta);
  }
  function chooseCase(i, n) {
    w.selected = i;
    c = db[i];
    unit = c.car ?? 0;
    curCustomer = c.person;
    curVehicle = c.vehicle;
    docIndex = -1;
    draftPerson = draftCar = false;
    save();
    go(n || c.stage);
  }
  function resetAll() {
    if (
      confirm("Replace the local portal data with the original demo records?")
    ) {
      init();
      save();
      role = 0;
      go(2);
    }
  }

  function setLanguage(lang) {
    language = lang;
    try {
      localStorage.setItem("flux_demo_lang", lang);
    } catch {}
    render();
  }
  const ROLE_SCREENS = {
    0: [1, 2, 15, 16, 17, 18, 19, 20, 21, 23, 24, 33, 34, 35, 36, 37, 38, 39, 40, 41, 43, 45, 46, 47],
    1: [1, 2, 15, 16, 21, 22, 23, 31, 32, 42, 43, 44, 47, 49, 50],
    2: [1, 2, 23, 25, 26, 27, 28, 29, 30, 43, 47],
    3: [1, 2, 23, 25, 26, 27, 28, 43, 47],
    4: [1, 2, 23, 37, 38, 43, 47],
    5: [1, 2, 23, 33, 34, 35, 36, 42, 43, 47],
    6: [1, 2, 3, 4, 44, 47, 48, 51, 53, 54, 55, 56],
    7: [1, 2, 6, 9, 10, 11, 12, 13, 14, 47, 51],
    8: [1, 2, 43, 47, 49, 50, 51, 52, 53],
    9: [1, 2, 47, 52, 53, 54],
    10: [1, 2, 7, 8, 47],
    11: [1, 2, 3, 4, 5, 6, 48],
  };
  function canAccess(n) {
    return (ROLE_SCREENS[role] || [1, 2]).includes(n);
  }
  function homeForRole(r) {
    return r === 11 ? 3 : r === 10 ? 7 : r === 7 ? 9 : r === 6 ? 48 : r === 8 ? 51 : r === 9 ? 52 : r === 2 || r === 3 ? 25 : r === 4 ? 37 : r === 5 ? 33 : 15;
  }
  function signIn() {
    const mail = V("mail"), pw = V("pw");
    if (mail !== "demo@flux.example" || pw !== "Flux2026")
      return ($("error").textContent =
        language === "Arabic"
          ? "بيانات الدخول غير صحيحة."
          : "Invalid email or password.");
    role = +V("who");
    go(2);
  }
  function navigate(n) {
    let eligible = (x) =>
      (x.stage === n && (!x.decision || n === 41 || (n === 42 && !x.resale))) ||
      (n === 45 && x.offers.length) ||
      (n === 34 && x.stage === 33);
    if (isCase(n) && n !== 43 && n !== 44 && db.length && !eligible(c)) {
      let i = db.findIndex(eligible);
      if (i >= 0) {
        chooseCase(i, n);
        notify("Showing " + id(c) + " · " + titles[n]);
        return;
      }
    }
    if (n === 18) draftPerson = false;
    if (n === 20) draftCar = false;
    go(n);
  }
  function go(n) {
    if ($("pop").open) $("pop").close();
    page = +n;
    if (location.pathname !== pathsForScreens[page])
      history.pushState(null, "", pathsForScreens[page]);
    render();
    window.scrollTo(0, 0);
  }
  const isCase = (n) =>
    [
      24, 25, 26, 27, 28, 29, 30, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42,
      43, 44, 45, 46,
    ].includes(n);
  function filterNav(t) {
    document.querySelectorAll("aside details").forEach((el) => {
      el.open = true;
      let show = false;
      el.querySelectorAll("button").forEach((b) => {
        b.hidden = !b.textContent.toLowerCase().includes(t.toLowerCase());
        if (!b.hidden) show = true;
      });
      el.hidden = !show;
    });
  }
  function switchDemo(r) {
    let values = [
      ...document.querySelectorAll(
        "#body input[id],#body select[id],#body textarea[id]",
      ),
    ]
      .filter((x) => x.type !== "file")
      .map((x) => [x.id, x.value, x.checked]);
    role = r;
    render();
    for (let [k, v, t] of values) {
      let el = $(k);
      if (el) {
        el.value = v;
        el.checked = t;
      }
    }
    for (let k of ["sheet", "terms", "payoff", "editor", "resale"])
      if ($(k)?.oninput) $(k).oninput();
  }
  function toggle() {
    if (innerWidth <= 960)
      document.querySelector("aside").classList.toggle("show");
    else {
      navFold = !navFold;
      document.body.classList.toggle("fold", navFold);
    }
  }
  function render() {
    actions = [];
    after = [];
    document.documentElement.dir = language === "Arabic" ? "rtl" : "ltr";
    document.documentElement.lang = language === "Arabic" ? "ar" : "en";
    document.body.className =
      (navFold ? "fold " : "") + ([39, 45].includes(page) ? "printing" : "");
    document.title = code(page) + " · " + titles[page] + " | FLUX";
    if (page === 1) {
      login();
      return;
    }

    let context = "";
    if (isCase(page) && db.length) {
      let ready = db.findIndex((x) => x.stage === page && !x.decision);
      if ([41, 42].includes(page))
        ready = db.findIndex((x) => x.stage === page && !x.resale);
      context = `<div class=case><label>Active case<br><select data-change="chooseCase(+this.value,page)">${opt(
        db.map((x) => id(x) + " · " + x.name),
        db.indexOf(c),
      )}</select></label><div><b>${E(c.year + " " + c.model)}</b><small>${E(c.plate + " · " + c.km.toLocaleString() + " km")}</small></div>${badge(state(c))}${ready >= 0 && db[ready] !== c ? link("Open ready case", () => chooseCase(ready, page)) : ""}${page !== 43 ? to(43, "Timeline", "link") : ""}</div>`;
    }
    let body =
      page === 33 &&
      (!c || !c.approved || c.decision || c.stage < 33 || c.stage > 39)
        ? card(
            "Stock directory",
            searchable(
              "Stock|Model|Price|Verified at|Last confirmed|Available",
              w.stock.map((z, i) => [
                E(z.code),
                E(z.model),
                money(z.price),
                E(z.verifiedAt || today() + " 09:00 AST"),
                E(z.confirmedAt || dateTime()),
                available(i),
              ]),
            ) +
              note(
                "Select a case with an approved valuation to reserve a replacement.",
              ) +
              act("Open eligible case", () => {
                let i = db.findIndex((x) => x.stage === 33);
                if (i >= 0) chooseCase(i, 33);
                else go(31);
              }),
          )
        : isCase(page) && !c && page !== 24
          ? card("Start your first case", to(17, "Find a customer", "primary"))
          : view();
    paint({
      page,
      body,
      context,
      toolbar: {
        guide: guidance[page - 1],
        newCase() {
          draftPerson = true;
          go(18);
        },
      },
      role,
      roles,
      language,
      setLanguage,
      signIn,
      storage,
      nav: {
        groups,
        titles,
        branch: w.branch,
        brand: w.brand,
        tenant: org().name,
        role,
        roles,
        language,
        setLanguage,
        canAccess,
        cases: db.map((x) => [id(x), x.name, x.model, x.plate].join(" · ")),
        chooseCase,
        navigate,
        go,
        toggle,
        filterNav,
        switchDemo,
        resetAll,
      },
    });
    after.forEach((fn) => fn());
    if (innerWidth > 960)
      document.querySelector("aside .active")?.scrollIntoView({
        block: "nearest",
      });
  }
  function view() {
    if (!canAccess(page))
      return deny(
        "Access denied for " + roles[role] + ". Use a permitted role.",
        homeForRole(role),
      );
    if (page <= 14) return setup(ctx);
    if ([15, 16, 23, 31, 49, 50].includes(page)) return reports(ctx);
    if (page <= 24) return records(ctx);
    if (page <= 32) return appraisal(ctx);
    if (page <= 38) return vehicles(ctx);
    if (page <= 46) return exchange(ctx);
    if (page <= 54) return operations(ctx);
    return imports(ctx);
  }
  function state(x) {
    return x.resale
      ? "Resold"
      : x.completed
        ? "Completed"
        : x.decision || (x.counter ? "Negotiating" : titles[x.stage]);
  }
  function deny(t, n) {
    return card(
      "Action required",
      note(E(t)) +
        to(n || c.stage, "Open " + titles[n || c.stage] + " →", "primary"),
    );
  }
  function guard(n) {
    return c.stage !== n
      ? deny(
          "This step is locked. Continue at " +
            titles[c.stage] +
            " or select another case.",
          c.stage,
        )
      : "";
  }
  function needRole(r) {
    return role === r
      ? ""
      : card(
          "Role required",
          note(
            "Access denied. Required role: " +
              roles[r] +
              ". Current role: " +
              roles[role] +
              ".",
          ),
        );
  }
  function rowsOf(entries) {
    return entries.map(([k, v]) => row(k, v)).join("");
  }
  function personList() {
    return w.people.map((p, i) => "C" + (100 + i) + " · " + p.name);
  }
  function casesTable(a) {
    const nextRoleFor = (x) =>
      x.completed || x.decision
        ? "Closed"
        : x.stage === 24
          ? "Sales consultant (Draft)"
          : [25, 27, 28, 29, 30].includes(x.stage)
            ? "Inspector"
            : x.stage === 26
              ? x.omit && !x.cleared
                ? "Inspection supervisor"
                : "Inspector"
              : x.stage === 32
                ? "Branch manager"
                : x.stage === 37 && x.payoff > (x.approved || 0)
                  ? "Finance officer"
                  : "Sales consultant";
    return a.map((x) => [
      link(id(x), () => chooseCase(db.indexOf(x))),
      E(x.name),
      E(x.model),
      E(x.owner),
      badge(
        x.stage === 24 ? "Draft" : state(x),
        x.decision === "Accepted" ? "green" : x.stage === 24 ? "amber" : "",
      ),
      E(nextRoleFor(x)),
      x.approved != null ? money(x.approved) : "—",
      link("Open →", () => chooseCase(db.indexOf(x))),
    ]);
  }
  function download(name, text, type = "text/plain") {
    downloadBlob(new Blob([text], { type }), name, true, 2000);
  }
  function eligible(t, v) {
    return (
      t.state === "Published" &&
      t.from <= today() &&
      t.end >= today() &&
      v.year >= t.min &&
      v.year <= t.max &&
      (t.model === "All" || v.model === t.model)
    );
  }
  function conditionScore(x) {
    let cond = x.condition || [];
    if (!cond.length) return 100;
    let applicable = cond.filter((v) => v !== 4 && v !== 0);
    if (!applicable.length) return 100;
    let penalty = applicable.reduce(
      (sum, v) => sum + (v === 2 ? 5 : v === 3 ? 12 : 0),
      0,
    );
    return Math.max(0, Math.min(100, 100 - penalty));
  }
  function costsFor(x) {
    let cond = x.condition || [];
    let bucket = (indices) =>
      indices.reduce((sum, idx) => sum + (costs[idx]?.[cond[idx] ?? 1] || 0), 0);
    return [
      Math.max(0, Math.round((x.km - 50000) * 0.1)),
      bucket([0, 1]),
      bucket([2, 3]),
      bucket([4, 5, 6, 9]),
      bucket([7, 8]),
      ({
        "Minor incident": 1000,
        "Major incident": 4500,
      }[x.accident] || 0) +
        ({
          Partial: 500,
          Unavailable: 1500,
        }[x.service] || 0),
    ];
  }
  function pictureList(x) {
    return (
      "<div class=row>" +
      x.photos
        .map(
          (p, i) =>
            '<div><img alt="Inspection evidence" class=thumb src="' +
            E(p.data) +
            '"><br><small>' +
            E(p.view) +
            " · " +
            E(p.time) +
            "</small>" +
            (page === 25 && x.stage === 25
              ? link("Remove", () => {
                  x.photos.splice(i, 1);
                  done("Photo removed", 25, x);
                })
              : "") +
            "</div>",
        )
        .join("") +
      "</div>"
    );
  }
  async function addPhoto(input) {
    let rec = c,
      f = input.files[0],
      view = V("angle");
    if (!f) return;
    check(
      ["image/jpeg", "image/png"].includes(f.type) && f.size <= 8388608,
      "Choose a JPEG or PNG up to 8 MB",
    );
    let url = URL.createObjectURL(f);
    try {
      let img = new Image();
      img.src = url;
      await img.decode();
      if (input !== $("photo") || rec !== c) return;
      let k = Math.min(1, 700 / Math.max(img.width, img.height)),
        a = document.createElement("canvas");
      a.width = Math.max(1, img.width * k);
      a.height = Math.max(1, img.height * k);
      a.getContext("2d").drawImage(img, 0, 0, a.width, a.height);
      rec.photos = rec.photos.filter((x) => x.view !== view);
      rec.photos.push({
        view,
        time: dateTime(),
        data: a.toDataURL("image/jpeg", 0.65),
      });
      $("gallery").innerHTML = pictureList(rec);
      save();
      notify("Photo stored locally");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function calcSafe(x) {
    return x.deds ? calc(x) : 0;
  }
  function holds(x) {
    return (
      x.hold &&
      x.hold.until > Date.now() &&
      !x.completed &&
      x.decision !== "Rejected" &&
      x.decision !== "Credit declined"
    );
  }
  function available(i) {
    return (
      w.stock[i].qty -
      db.filter((x) => x !== c && holds(x) && x.hold.unit === i).length
    );
  }
  function quote(i = c.car) {
    let t = w.stock[i],
      discount = c.stack === "No" ? 0 : t.discount;
    return {
      car: i,
      model: t.model,
      price: t.price,
      discount,
      bonus: c.bonus || 0,
      trade: c.approved,
      payoff: c.payoff || 0,
      diff: round(
        t.price - discount - (c.bonus || 0) - c.approved + (c.payoff || 0),
      ),
    };
  }
  function priceLines(q, ar = false) {
    return [
      [ar ? "سعر السيارة" : "Replacement price", q.price],
      [ar ? "الخصم" : "Discount", -q.discount],
      [ar ? "الحافز" : "Campaign bonus", -(q.bonus || 0)],
      [ar ? "قيمة الاستبدال" : "Trade-in credit", -q.trade],
      [ar ? "تسوية القرض" : "Loan payoff", q.payoff || 0],
      [ar ? "فرق السعر" : "Upgrade difference", q.diff],
    ]
      .map(([k, v]) => line(k, "<bdi>" + money(v) + "</bdi>"))
      .join("");
  }
  function documentView(o, i, ar) {
    let z = o.terms || {},
      ref = "OF-" + c.id + "-" + String(i + 1).padStart(2, "0");
    return (
      '<section class="card doc" dir="' +
      (ar ? "rtl" : "ltr") +
      '" lang="' +
      (ar ? "ar" : "en") +
      '">' +
      logo +
      "<h1>" +
      (ar ? "عرض استبدال وترقية السيارة" : "Vehicle upgrade offer") +
      "</h1>" +
      row(ar ? "المرجع" : "Reference", ref) +
      row(ar ? "العميل" : "Customer", c.name) +
      row(ar ? "السيارة الحالية" : "Existing vehicle", c.year + " " + c.model) +
      row(
        ar ? "السيارة الجديدة" : "Replacement",
        o.model || w.stock[o.car].model,
      ) +
      priceLines(o, ar) +
      row(ar ? "الدفعة الأولى" : "Deposit", money(z.deposit || 0)) +
      row(ar ? "الرسوم" : "Fees", money(z.fees || 0)) +
      row(ar ? "الفائدة" : "Interest", money(z.interest || 0)) +
      row(
        ar ? "الرصيد بعد الدفعة" : "Balance after deposit",
        money(z.total ?? Math.max(0, o.diff)),
      ) +
      (z.months
        ? row(ar ? "عدد الأقساط" : "Installments", z.months) +
          row(ar ? "القسط الشهري" : "Monthly", money(z.each)) +
          row(ar ? "القسط الأخير" : "Final payment", money(z.final))
        : "") +
      row(ar ? "تاريخ الإصدار" : "Issued", time(o.created)) +
      row(ar ? "صالح حتى" : "Valid until", time(o.until)) +
      "<small>" +
      (ar
        ? "نسخة تجريبية غير ملزمة · توقيت قطر"
        : "Non-binding sample · Qatar time") +
      "</small></section>"
    );
  }
  const controller = new AbortController();
  const listen = (name, fn) =>
    document.addEventListener(name, fn, {
      signal: controller.signal,
    });

  listen("click", (e) => {
    const key = e.target.closest("[data-action]")?.dataset.action;
    if (!key) return;
    const m = /^run\((\d+)\)$/.exec(key);
    if (m) run(+m[1]);
  });
  listen("change", (e) => {
    const el = e.target;
    if (el.dataset.change === "chooseCase(+this.value,page)")
      chooseCase(+el.value, page);
  });
  listen("input", (e) => {
    const k = e.target.dataset.filter?.match(/^filterRows\('([^']+)'\)$/);
    if (k) filterRows(k[1]);
  });
  const ctx = {
    get $() {
      return $;
    },
    get C() {
      return C;
    },
    get E() {
      return E;
    },
    get F() {
      return F;
    },
    get N() {
      return N;
    },
    get S() {
      return S;
    },
    get T() {
      return T;
    },
    get V() {
      return V;
    },
    get act() {
      return act;
    },
    get addPhoto() {
      return addPhoto;
    },
    get advance() {
      return advance;
    },
    get after() {
      return after;
    },
    get amount() {
      return amount;
    },
    get analyze() {
      return analyze;
    },
    get available() {
      return available;
    },
    get badge() {
      return badge;
    },
    get batch() {
      return batch;
    },
    set batch(value) {
      batch = value;
    },
    get bind() {
      return bind;
    },
    get breakdown() {
      return breakdown;
    },
    get c() {
      return c;
    },
    set c(value) {
      c = value;
    },
    get calc() {
      return calc;
    },
    get calcSafe() {
      return calcSafe;
    },
    get campaign() {
      return campaign;
    },
    set campaign(value) {
      campaign = value;
    },
    get car() {
      return car;
    },
    get card() {
      return card;
    },
    get caseFilter() {
      return caseFilter;
    },
    set caseFilter(value) {
      caseFilter = value;
    },
    get casesTable() {
      return casesTable;
    },
    get check() {
      return check;
    },
    get chooseCase() {
      return chooseCase;
    },
    get cmd() {
      return cmd;
    },
    get conditionScore() {
      return conditionScore;
    },
    get costsFor() {
      return costsFor;
    },
    get curCustomer() {
      return curCustomer;
    },
    set curCustomer(value) {
      curCustomer = value;
    },
    get curVehicle() {
      return curVehicle;
    },
    set curVehicle(value) {
      curVehicle = value;
    },
    get dateTime() {
      return dateTime;
    },
    get days() {
      return days;
    },
    get db() {
      return db;
    },
    get deny() {
      return deny;
    },
    get docIndex() {
      return docIndex;
    },
    set docIndex(value) {
      docIndex = value;
    },
    get documentView() {
      return documentView;
    },
    get done() {
      return done;
    },
    get download() {
      return download;
    },
    get draftCar() {
      return draftCar;
    },
    set draftCar(value) {
      draftCar = value;
    },
    get draftPerson() {
      return draftPerson;
    },
    set draftPerson(value) {
      draftPerson = value;
    },
    get eligible() {
      return eligible;
    },
    get empty() {
      return empty;
    },
    get fields() {
      return fields;
    },
    get go() {
      return go;
    },
    get grades() {
      return grades;
    },
    get grid() {
      return grid;
    },
    get guard() {
      return guard;
    },
    get holds() {
      return holds;
    },
    get icon() {
      return icon;
    },
    get id() {
      return id;
    },
    get labels() {
      return labels;
    },
    get language() {
      return language;
    },
    set language(value) {
      language = value;
    },
    get last() {
      return last;
    },
    get line() {
      return line;
    },
    get link() {
      return link;
    },
    get loaded() {
      return loaded;
    },
    set loaded(value) {
      loaded = value;
    },
    get mapV() {
      return mapV;
    },
    set mapV(value) {
      mapV = value;
    },
    get member() {
      return member;
    },
    set member(value) {
      member = value;
    },
    get metric() {
      return metric;
    },
    get mixed() {
      return mixed;
    },
    get modal() {
      return modal;
    },
    get models() {
      return models;
    },
    get money() {
      return money;
    },
    get navigate() {
      return navigate;
    },
    get needRole() {
      return needRole;
    },
    get note() {
      return note;
    },
    get notify() {
      return notify;
    },
    get offerId() {
      return offerId;
    },
    get on() {
      return on;
    },
    get opt() {
      return opt;
    },
    get option() {
      return option;
    },
    get org() {
      return org;
    },
    get page() {
      return page;
    },
    get parse() {
      return parse;
    },
    get parts() {
      return parts;
    },
    get personList() {
      return personList;
    },
    get pictureList() {
      return pictureList;
    },
    get priceLines() {
      return priceLines;
    },
    get prices() {
      return prices;
    },
    get primary() {
      return primary;
    },
    get profiles() {
      return profiles;
    },
    get quote() {
      return quote;
    },
    get render() {
      return render;
    },
    get req() {
      return req;
    },
    get role() {
      return role;
    },
    set role(value) {
      role = value;
    },
    get roles() {
      return roles;
    },
    get root() {
      return root;
    },
    get round() {
      return round;
    },
    get row() {
      return row;
    },
    get rowsOf() {
      return rowsOf;
    },
    get sample() {
      return sample;
    },
    get save() {
      return save;
    },
    get searchable() {
      return searchable;
    },
    get state() {
      return state;
    },
    get switchDemo() {
      return switchDemo;
    },
    get table() {
      return table;
    },
    get tenant() {
      return tenant;
    },
    set tenant(value) {
      tenant = value;
    },
    get time() {
      return time;
    },
    get titles() {
      return titles;
    },
    get to() {
      return to;
    },
    get today() {
      return today;
    },
    get unit() {
      return unit;
    },
    set unit(value) {
      unit = value;
    },
    get upload() {
      return upload;
    },
    set upload(value) {
      upload = value;
    },
    get w() {
      return w;
    },
    get yes() {
      return yes;
    },
  };
  function openPath() {
    const n = pathsForScreens.indexOf(location.pathname);
    if (n > 0) navigate(n);
    else go(1);
  }
  window.addEventListener("popstate", openPath, {
    signal: controller.signal,
  });
  openPath();
  return () => {
    controller.abort();
    clearTimeout(timer);
    document.body.className = "";
  };
}
