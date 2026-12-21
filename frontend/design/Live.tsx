"use client";
import { downloadBlob } from "@/lib/download";
import { useRef, useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import titles from "./titles.json";
import api from "./api.json";
import { paths } from "./paths";
import { Button } from "@/components/ui/button";
const labels: Record<string, string> = {
  S: "Sales",
  I: "Inspector",
  M: "Manager",
  F: "Finance",
  V: "Inventory",
  H: "Supervisor",
  O: "Operations",
  A: "Admin",
  U: "Auditor",
  B: "Billing",
  L: "Reconciliation",
  D: "Privacy",
  X: "Platform",
};
const outputs: Record<number, string> = {
  43: "draftId",
  89: "fileId",
  110: "importId",
  99: "exportId",
  31: "customerId",
  36: "vehicleId",
  46: "caseId",
  51: "inspectionId",
  60: "referenceId",
  62: "valuationId",
  64: "taskId",
  66: "approvalId",
  67: "approvalId",
  70: "reservationId",
  74: "financeReviewId",
  78: "offerId",
  93: "postingId",
  92: "handoffId",
};
const steps = [
  31, 36, 35, 46, 51, 50, 53, 60, 62, 64, 66, 70, 74, 78, 77, 93, 92, 80,
];
const code = (id: number) => "UI" + String(id).padStart(2, "0");
export default function Live({
  id,
  primary = false,
  originalLabels = [],
}: {
  id: number;
  primary?: boolean;
  originalLabels?: string[];
}) {
  const ops = api
    .map((x, index) => ({ ...x, index }))
    .filter((x) => x.screen === code(id));
  const [idx, setIdx] = useState(
      (
        {
          18: 31,
          19: 35,
          20: 36,
          24: 46,
          25: 51,
          30: 62,
          34: 70,
          39: 78,
          40: 80,
        } as Record<number, number>
      )[id] ??
        ops[0]?.index ??
        0,
    ),
    [role, setRole] = useState("S"),
    [user, setUser] = useState<any>(null),
    [refs, setRefs] = useState<any>({}),
    [result, show] = useState(""),
    [busy, setBusy] = useState(false);
  const op = api[idx],
    fields: any = op.fields || {},
    root = "/api/v1";
  useEffect(() => {
    const s = sessionStorage;
    const account = JSON.parse(s.fluxLogin || "null");
    if (account?.token) {
      s.removeItem("fluxLogin");
      s.removeItem("fluxRefs");
      return;
    }
    setUser(account);
    if (account?.role) setRole(account.role);
    setRefs(JSON.parse(s.fluxRefs || "{}"));
    function jumpTo() {
      const jump = Number(location.hash.slice(4));
      if (location.hash.startsWith("#api") && api[jump]?.screen === code(id)) {
        setIdx(jump);
        show("");
      }
    }
    jumpTo();
    window.addEventListener("hashchange", jumpTo);
    return () => window.removeEventListener("hashchange", jumpTo);
  }, [id]);
  const autosave = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sending = useRef(false);
  const [choices, setChoices] = useState<Record<string, any[]>>({});
  const [draftStatus, setDraftStatus] = useState("");
  useEffect(() => {
    setDraftStatus("");
    setChoices({});
    const abort = new AbortController();
    const sources: Record<string, number> = {
      customerId: 30,
      vehicleId: 34,
      vehicleKey: 34,
      campaignId: 38,
      caseId: 42,
      stockId: 68,
      policyId: 105,
      referenceId: 59,
      taskId: 63,
      reviewId: 113,
      jobId: 6,
      userId: 20,
      notificationId: 94,
      alertId: 96,
      importId: 109,
      exportId: 100,
    };
    if (user)
      for (const [name, index] of Object.entries(sources)) {
        const list = api[index];
        if (
          !(name in fields || (op.path.includes("{id}") && target === name)) ||
          !user.actions.includes(list.operationId)
        )
          continue;
        fetch(root + list.path, {
          signal: abort.signal,
          headers: { "X-CSRF-Token": user.csrf },
        })
          .then(async (response) => {
            if (!response.ok) return;
            const data = await response.json();
            if (!abort.signal.aborted && Array.isArray(data.items))
              setChoices((old) => ({ ...old, [name]: data.items }));
          })
          .catch(() => {});
      }
    return () => {
      abort.abort();
      clearTimeout(autosave.current);
    };
  }, [idx, user]);
  if (!ops.length) return null;
  function remember(x: any) {
    const next = { ...refs, ...x };
    setRefs(next);
    sessionStorage.fluxRefs = JSON.stringify(next);
  }
  const defaults: any = {
    ...refs,
    ...(idx === 44 ? refs.draftFields : {}),
    branchId: refs.branch,
    proofId: refs.sampleFiles?.[6],
    checklistVersion: refs.checklistVersion || 1,
    itemCode: refs.checklist?.[refs.item || 0],
    score: 90,
    evidenceIds:
      idx === 50
        ? refs.sampleFiles?.[(refs.item || 0) % 6]
        : refs.sampleFiles?.slice(0, 6)?.join(","),
    asOf: new Date().toISOString().slice(0, 10),
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
    eventAt: new Date().toISOString(),
    confirmed: true,
    simulated: true,
    fees: "0.00",
    verifiedAmount: "0.00",
    channel: "print",
  };
  const target = (
    {
      workflows: "jobId",
      suggestions: "suggestionId",
      deliveries: "deliveryId",
      notifications: "notificationId",
      alerts: "alertId",
      users: "userId",
      roles: "roleId",
      drafts: "draftId",
      files: "fileId",
      imports: "importId",
      reviews: "reviewId",
      memberships: "membershipId",
      branches: "branch",
      campaigns: "campaignId",
      policies: "policyId",
      tenants: "tenant",
      jobs: "jobId",
      reports: "exportId",
      customers: "customerId",
      vehicles: "vehicleId",
      cases: "caseId",
      inspections: "inspectionId",
      valuations: "valuationId",
      approvals: "taskId",
      offers: "offerId",
      postings: "postingId",
      reservations: "reservationId",
    } as any
  )[op.path.split("/")[1]];
  async function submit(e: React.FormEvent<HTMLFormElement>, login = false) {
    e.preventDefault();
    if (busy || sending.current) return;
    clearTimeout(autosave.current);
    sending.current = true;
    const submitted = e.currentTarget;
    setBusy(true);
    show("");
    const form = new FormData(e.currentTarget);
    try {
      const headers: any = {},
        body: any = {};
      if (!login) {
        headers["X-CSRF-Token"] = user.csrf;

        headers["If-Match"] = form.get("_rev") || "1";
        for (const name in fields) {
          const v = String(form.get(name) || "").trim(),
            t = fields[name].type;
          if (v)
            body[name] =
              t === "integer"
                ? Number(v)
                : t === "boolean"
                  ? v === "true"
                  : t === "array"
                    ? v.split(",").map((x) => x.trim())
                    : v;
        }
      } else {
        const email = String(form.get("email") || "").trim().toLowerCase();
        const secretEl = e.currentTarget.elements.namedItem(
          "secret",
        ) as HTMLInputElement;
        const secret = secretEl.value;
        secretEl.value = "";
        if (email === "admin@admin.com") {
          body.email = email;
          body.password = secret;
        } else {
          body.secret = secret;
          body.role = role;
        }
      }
      const method = login ? "POST" : op.method;
      if (login || idx !== 89) headers["Content-Type"] = "application/json";
      let retrySlot = "";
      if (login) headers["X-Flux-Session"] = "cookie";
      else if (method !== "GET") {
        const file = form.get("file");
        const digest = async (value: ArrayBuffer) =>
          Array.from(
            new Uint8Array(await crypto.subtle.digest("SHA-256", value)),
            (x) => x.toString(16).padStart(2, "0"),
          ).join("");
        const contents =
          file instanceof File ? await digest(await file.arrayBuffer()) : "";
        retrySlot =
          "fluxRetry:" +
          (await digest(
            new TextEncoder().encode(
              JSON.stringify([
                user.csrf,
                idx,
                form.get("_id"),
                headers["If-Match"],
                body,
                contents,
              ]),
            ).buffer,
          ));
        headers["Idempotency-Key"] =
          sessionStorage.getItem(retrySlot) || crypto.randomUUID();
        sessionStorage.setItem(retrySlot, headers["Idempotency-Key"]);
      }
      const r = await fetch(
        root +
          (login
            ? body.email === "admin@admin.com"
              ? "/admin/login"
              : "/dev/login"
            : op.path.replace(
                "{id}",
                encodeURIComponent(String(form.get("_id"))),
              )),
        {
          headers,
          method,
          body:
            method === "GET"
              ? undefined
              : !login && idx === 89
                ? form
                : JSON.stringify(body),
        },
      );
      if (r.ok && !login && idx === 90) {
        downloadBlob(
          await r.blob(),
          r.headers.get("content-type")?.includes("pdf")
            ? "FLUX-offer.pdf"
            : "evidence.bin",
        );
        show("Download started");
        return;
      }
      const data = r.status === 204 ? {} : await r.json();
      if (
        retrySlot &&
        (r.ok || [400, 401, 403, 404, 409, 412, 422].includes(r.status))
      )
        sessionStorage.removeItem(retrySlot);
      if (idx === 44 && !login)
        setDraftStatus(
          r.ok
            ? "Saved revision " + data.revision
            : "Draft not saved. Review the response before retrying.",
        );
      if (!login && (r.status === 401 || (idx === 1 && r.ok))) {
        sessionStorage.removeItem("fluxLogin");
        sessionStorage.removeItem("fluxRefs");
        setUser(null);
        setRefs({});
        show("Session ended. Sign in again.");
        return;
      }
      if (r.ok && login) {
        sessionStorage.fluxLogin = JSON.stringify(data);
        setUser(data);
        const { token, csrf, actions, ...ids } = data;
        if (
          user?.role !== data.role ||
          user?.membershipId !== data.membershipId
        ) {
          setRefs(ids);
          sessionStorage.fluxRefs = JSON.stringify(ids);
        } else remember(ids);
        setRole(data.role);
        show("Connected as " + labels[data.role]);
        return;
      }
      if (r.ok) {
        const changes: any = {};
        if (idx === 52 && data.template) {
          changes.checklist = data.template.items.map((t: any) => t.code);
          changes.checklistVersion = data.template.version;
          changes.item = data.findings?.length || 0;
          changes.inspectionId = data.id;
        }
        if (outputs[idx] && data.id) changes[outputs[idx]] = data.id;
        for (const k of ["reviewId", "jobId", "cutoffRef", "fileId"])
          if (data[k]) changes[k] = data[k];
        if (idx === 36)
          Object.assign(changes, {
            vehicleKey: body.vehicleKey,
            trim: body.trim,
          });
        if (idx === 51) {
          changes.item = 0;
          changes.checklist = data.checklist;
          changes.checklistVersion = data.template.version;
          changes.caseId = body.caseId;
          changes.caseRevision = data.caseRevision;
        }
        if ([46, 47, 48, 53].includes(idx)) {
          changes.caseId = data.id;
          changes.caseRevision = data.revision;
        }
        if ([43, 44, 45].includes(idx)) {
          changes.draftId = data.id;
          changes.draftFields = data.payload || {};
          if (idx === 44)
            (submitted.elements.namedItem("_rev") as HTMLInputElement).value =
              String(data.revision);
          changes.draftRevision = data.revision;
        }
        if (idx === 39) changes.campaignId = data.id;
        if (idx === 11) changes.planId = data.planId;
        if (idx === 57) changes.suggestionId = data.id;
        if (idx === 62) changes.caseRevision = undefined;
        if (idx === 4) changes.branch = body.branchId;
        if (idx === 50) changes.item = (refs.item || 0) + 1;
        if (idx === 62) changes.approvedCredit = data.suggested;
        if (idx === 77) changes.pairDigest = data.pairDigest;

        remember(changes);
      }
      show(r.status + "  " + JSON.stringify(data, null, 2));
    } catch {
      if (idx === 44)
        setDraftStatus("Save interrupted. Retry the unchanged draft.");
      show("Check that the local Express server is running on port 4000.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  const readable = (v: string) =>
    v.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());
  const fieldName = (v: string) =>
    originalLabels.find((x) => x.toLowerCase() === readable(v).toLowerCase()) ||
    readable(v);
  const action =
    (
      {
        1: "Sign out",
        4: "Open workspace",
        31: "Save profile",
        35: "Link vehicle",
        36: "Save vehicle",
        46: "Submit for inspection",
        51: "Start inspection",
        50: "Save finding",
        53: "Sign inspection",
        62: "Calculate valuation",
        64: "Submit valuation",
        66: "Record decision",
        70: "Confirm reservation",
        78: "Generate offer",
        80: "Record response",
        89: "Upload file",
        90: "Download file",
      } as Record<number, string>
    )[idx] || readable(op.operationId);
  const content = (
    <>
      <style>
        {
          ".fluxLive::backdrop{background:#09234666}.fluxLive :is(input,select){display:block;width:100%;height:36px;border:1px solid #94a3b8;background:white;color:#123;padding:5px;margin:3px 0 9px}.fluxLive button{background:#0067ad;color:white;padding:7px 12px;margin:4px 0}.fluxLive a{color:#0067ad;text-decoration:underline}.fluxLive pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#eff5fa;padding:12px;font-size:12px}"
        }
      </style>
      <div className="tools">
        {user &&
          user.actions?.includes(op.operationId) &&
          ![2, 15, 56, 82].includes(idx) && (
            <Button
              className="flat"
              type="submit"
              form="transaction"
              disabled={busy}
            >
              {action}
            </Button>
          )}
        <Button
          className="flat"
          type="button"
          disabled={busy}
          onClick={() => location.reload()}
        >
          Refresh
        </Button>
        {id === 1 && user && <a href={paths[2]}>Select workspace</a>}
      </div>
      <strong style={{ fontSize: 19 }}>{code(id)} · Training database</strong>
      <p>Use synthetic data only.</p>
      {user && (
        <select
          aria-label="Screen"
          value={id}
          onChange={(e) => location.assign(paths[Number(e.target.value)])}
        >
          {titles.slice(1, 57).map((title, j) => (
            <option value={j + 1} key={j}>
              {title}
            </option>
          ))}
        </select>
      )}
      {user && id !== 1 && <a href={paths[1] + "#api1"}>Sign out</a>}
      <details open={!user}>
        <summary>
          {user ? "Switch role · " + labels[user.role] : "Connect to local API"}
        </summary>
        <form onSubmit={(e) => submit(e, true)}>
          <input
            type="email"
            name="email"
            placeholder="admin@admin.com or leave blank"
            autoComplete="off"
          />
          <select
            disabled={busy}
            aria-label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            {Object.entries(labels).map(([k, v]) => (
              <option key={k} value={k}>
                {k} · {v}
              </option>
            ))}
          </select>
          <input
            type="password"
            name="secret"
            placeholder="admin1234 or paste role key from backend/.training-keys/"
            required
          />
          <Button disabled={busy}>Connect</Button>
        </form>
      </details>
      {user && (
        <>
          <details>
            <summary>Saved IDs and sample evidence</summary>
            <pre>{JSON.stringify(refs, null, 2)}</pre>
          </details>
          <details>
            <summary>Trade-in walkthrough</summary>
            {steps.map((j) => (
              <div key={j}>
                <a
                  href={paths[Number(api[j].screen.slice(2))] + "#api" + j}
                  onClick={() => {
                    if (api[j].screen === code(id)) {
                      setIdx(j);
                      show("");
                    }
                  }}
                >
                  {api[j].screen} · {api[j].roles[0]} · {api[j].method}{" "}
                  {api[j].path}
                </a>
              </div>
            ))}
          </details>
          <select
            disabled={busy}
            aria-label="Operation"
            value={idx}
            onChange={(e) => {
              setIdx(+e.target.value);
              history.replaceState(history.state, "", "#api" + e.target.value);
              show("");
            }}
          >
            {ops.map((x) => (
              <option key={x.index} value={x.index}>
                {readable(x.operationId)} · {x.method} {x.path}
              </option>
            ))}
          </select>
          <p>Allowed roles · {op.roles}</p>
          {[2, 15, 56, 82].includes(idx) ? (
            <p role="alert">Disabled in training mode</p>
          ) : !user.actions?.includes(op.operationId) ? (
            <p role="alert">
              This account lacks access. Select an authorized role and enter its
              own key.
            </p>
          ) : (
            <form
              id="transaction"
              key={
                user.membershipId +
                idx +
                "-" +
                (idx === 44 ? "draft" + refs.draftId : JSON.stringify(refs))
              }
              onInput={(e) => {
                const el = e.target as HTMLInputElement,
                  form = e.currentTarget;
                if (idx === 44) {
                  clearTimeout(autosave.current);
                  if (el.name.startsWith("_")) {
                    setDraftStatus("");
                    return;
                  }
                  setDraftStatus("Unsaved changes");
                  autosave.current = setTimeout(() => {
                    if (
                      form.isConnected &&
                      !sending.current &&
                      form.checkValidity()
                    )
                      form.requestSubmit();
                  }, 1200);
                }
                const key = el.name === "_id" ? target : el.name;
                const row = choices[key]?.find((x) => x.id === el.value);
                const field = form.elements.namedItem(
                  "_rev",
                ) as HTMLInputElement | null;
                if (
                  row &&
                  field &&
                  (el.name === "_id" ||
                    (!op.path.includes("{id}") &&
                      ["stockId", "caseId"].includes(key)))
                )
                  field.value = String(row.revision || 1);
              }}
              onSubmit={(e) => submit(e)}
            >
              {idx === 44 && !refs.draftId && (
                <p>Load a saved draft or create one before editing.</p>
              )}
              {idx === 50 && refs.checklist && (
                <p>
                  Checklist {refs.checklistVersion}. Recorded {refs.item} of{" "}
                  {refs.checklist.length} items.
                </p>
              )}
              <fieldset
                disabled={busy || (idx === 44 && !refs.draftId)}
                style={{ border: 0, padding: 0, minWidth: 0 }}
              >
                {Object.entries(choices).map(([name, items]) => (
                  <datalist id={"ref-" + name} key={name}>
                    {items.map((x) => (
                      <option
                        key={x.id}
                        value={name === "vehicleKey" ? x.vehicleKey : x.id}
                      >
                        {x.displayName ||
                          x.caseNumber ||
                          x.vehicleKey ||
                          x.code ||
                          x.name ||
                          x.state ||
                          x.id}
                      </option>
                    ))}
                  </datalist>
                ))}
                {idx === 44 && (
                  <p aria-live="polite">
                    Edits save after a pause. {draftStatus}
                  </p>
                )}
                {op.path.includes("{id}") && (
                  <label>
                    Record ID
                    <input
                      list={"ref-" + target}
                      name="_id"
                      readOnly={idx === 44}
                      defaultValue={refs[target]}
                      required
                    />
                  </label>
                )}
                {(op.parameters as string[]).includes("If-Match") && (
                  <label>
                    Revision
                    <input
                      name="_rev"
                      readOnly={idx === 44}
                      type="number"
                      min={1}
                      required
                      defaultValue={
                        idx === 44
                          ? (refs.draftRevision ?? 1)
                          : idx === 48
                            ? (refs.caseRevision ?? 1)
                            : idx === 50 || idx === 53
                              ? (refs.caseRevision ?? 2)
                              : idx === 62
                                ? (refs.caseRevision ?? 3)
                                : idx === 74 || idx === 78
                                  ? 6
                                  : 1
                      }
                    />
                  </label>
                )}
                {Object.keys(fields).map((k) => {
                  const x = fields[k],
                    opts =
                      x.enum ||
                      (x.type === "boolean" ? ["true", "false"] : null);
                  return (
                    <label key={k} style={{ display: "block" }}>
                      {fieldName(k)}
                      {idx !== 44 && x.required ? " *" : ""}
                      {opts ? (
                        <select
                          name={k}
                          required={idx !== 44 && x.required}
                          defaultValue={String(
                            defaults[k] ?? (x.required ? opts[0] : ""),
                          )}
                        >
                          {!x.required && <option value="">Select</option>}
                          {opts.map((v: string) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      ) : (
                        <Input
                          list={"ref-" + k}
                          aria-label={fieldName(k)}
                          type={
                            k === "file"
                              ? "file"
                              : x.type === "integer"
                                ? "number"
                                : "text"
                          }
                          required={idx !== 44 && x.required}
                          name={k}
                          placeholder={
                            x.description ||
                            x.format ||
                            (x.type === "array" ? "Comma separated" : "")
                          }
                          defaultValue={k === "file" ? undefined : defaults[k]}
                          min={x.minimum}
                          max={x.maximum}
                          minLength={x.minLength}
                          maxLength={x.maxLength}
                        />
                      )}
                    </label>
                  );
                })}
                <Button disabled={busy}>
                  {busy
                    ? "Working…"
                    : op.method === "GET"
                      ? "Load records"
                      : "Submit to training database"}
                </Button>
              </fieldset>
            </form>
          )}
        </>
      )}
      {result && <Result key={result} value={result} />}
    </>
  );
  return (
    <section className="fluxLive" dir="ltr">
      {content}
    </section>
  );
}
function Result({ value }: { value: string }) {
  const [query, filter] = useState("");
  let data: any;
  try {
    data = JSON.parse(value.slice(5));
  } catch {}
  const rows = Array.isArray(data?.items)
    ? data.items
    : Array.isArray(data)
      ? data
      : null;
  const keys: string[] = rows
    ? Array.from(
        new Set<string>(rows.flatMap((r: any) => Object.keys(r || {}))),
      )
    : [];
  return (
    <div>
      {rows && (
        <>
          <label>
            Filter records
            <Input value={query} onChange={(e) => filter(e.target.value)} />
          </label>
          <div style={{ overflow: "auto", maxHeight: 400 }}>
            <table>
              <thead>
                <tr>
                  {keys.map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows
                  .filter((r: any) =>
                    JSON.stringify(r)
                      .toLowerCase()
                      .includes(query.toLowerCase()),
                  )
                  .map((r: any, i: number) => (
                    <tr key={i}>
                      {keys.map((k) => (
                        <td key={k}>
                          {typeof r[k] === "object"
                            ? JSON.stringify(r[k])
                            : String(r[k] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
            {!rows.length && <p>No records</p>}
          </div>
        </>
      )}
      <pre role="status">{value}</pre>
    </div>
  );
}
