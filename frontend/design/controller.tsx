"use client";
import { downloadBlob } from "@/lib/download";
import Live from "./Live";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { paths, demoPath } from "./paths";
import titles from "./titles.json";
import screens from "./screens.json";
import flow from "./flow.json";
const next: Record<number, number> = {
  3: 48,
  4: 3,
  6: 5,
  7: 8,
  8: 7,
  12: 11,
  14: 13,
  15: 23,
  16: 49,
  24: 25,
  26: 29,
  32: 33,
  39: 45,
  40: 41,
  41: 43,
  42: 49,
  44: 34,
  46: 40,
  47: 43,
  48: 3,
  49: 50,
  50: 49,
  51: 43,
  52: 51,
  54: 53,
  56: 55,
};
function rows() {
  return Array.from(document.querySelectorAll<HTMLTableRowElement>("tbody tr"));
}
function filterTable() {
  const q =
    document
      .querySelector<HTMLInputElement>(".filters input")
      ?.value.toLowerCase() || "";
  const stage =
    document.querySelector<HTMLSelectElement>(".filters select")?.value;
  rows().forEach(
    (row) =>
      (row.hidden =
        (!row.innerText.toLowerCase().includes(q) &&
          !row.textContent?.toLowerCase().includes(q)) ||
        (!!stage && !row.cells[4]?.textContent?.includes(stage))),
  );
  const empty = document.querySelector<HTMLElement>("#empty");
  if (empty) empty.hidden = rows().some((r) => !r.hidden);
}
function exportCSV() {
  const data = Array.from(
    document.querySelectorAll<HTMLTableRowElement>("tr:not([hidden])"),
    (r) =>
      Array.from(
        r.cells,
        (c) => '"' + c.innerText.replaceAll('"', '""') + '"',
      ).join(","),
  ).join("\n");
  downloadBlob(new Blob([data], { type: "text/csv" }), "FLUX-demo.csv");
}
type Message = { title: string; body: string[]; target?: number };
export default function Controller({
  id,
  children,
}: {
  id: number;
  children: React.ReactNode;
}) {
  const router = useRouter(),
    dialog = useRef<HTMLDialogElement>(null);
  const [query, search] = useState<string | null>(null),
    [revision, refresh] = useState(0),
    [info, display] = useState<Message>();
  const screen = screens[id - 1];
  function open(title: string, body: string[], target?: number) {
    display({ title, body, target });
    dialog.current?.showModal();
  }
  function visit(n: number) {
    if(n===0)n=15;
    dialog.current?.close();
    search(null);
    document.body.className = "";
    if (n === id) refresh((v) => v + 1);
    else if (paths[n]) router.push(paths[n]);
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") search(null);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.querySelector<HTMLInputElement>(".search input")?.focus();
      }
      if (e.key === "Enter" && (e.target as Element).matches(".search input"))
        document.querySelector<HTMLButtonElement>("#results button")?.click();
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.className = "";
    };
  }, []);
  function changed(el: HTMLInputElement) {
    const value = el.value.toLowerCase();
    switch (el.dataset.filter) {
      case "find":
        search(value);
        break;
      case "filterTable":
        filterTable();
        break;
      case "filterNav":
        document
          .querySelectorAll<HTMLDetailsElement>("aside details")
          .forEach((d) => {
            d.open = true;
            d.querySelectorAll("button").forEach(
              (b) => (b.hidden = !b.textContent?.toLowerCase().includes(value)),
            );
            d.hidden = !d.querySelector("button:not([hidden])");
          });
        break;
    }
    if (el.dataset.check)
      rows()
        .filter((r) => !r.hidden)
        .forEach((r) => {
          const item = r.querySelector("input");
          if (item) item.checked = el.checked;
        });
  }
  function handle(target: Element) {
    if(target.closest(".fluxLive")) return;
    if (!target.closest(".search")) search(null);
    const b = target.closest<HTMLElement>("[data-go],[data-sort],[data-photo]");
    if (!b) return;
    if (b.dataset.sort) {
      const i = +b.dataset.sort,
        dir = b.dataset.order === "asc" ? -1 : 1;
      b.dataset.order = dir === 1 ? "asc" : "desc";
      rows()
        .sort(
          (x, y) =>
            dir *
            x.cells[i].innerText.localeCompare(
              y.cells[i].innerText,
              undefined,
              { numeric: true },
            ),
        )
        .forEach((row) => row.parentElement?.append(row));
      return;
    }
    if (b.dataset.photo) {
      if (b.innerText === "View")
        return open("Confirmed view", [
          "Sample evidence only. No customer image is stored.",
        ]);
      const label = b.previousElementSibling;
      if (label) {
        label.textContent = "Saved";
        label.className = "ok";
      }
      b.textContent = "View";
      return;
    }
    const k = b.dataset.go;
    if (!k) return;
    if (/^\d+$/.test(k)) return visit(+k);
    switch (k) {
      case "menu":
        if (!id || id > 56) search("");
        else document.body.classList.toggle(innerWidth < 851 ? "open" : "hide");
        break;
      case "refresh":
      case "clear":
      case "backtab":
        visit(id);
        break;
      case "recent":
      case "due":
        document
          .querySelectorAll<HTMLElement>(".tabs button")
          .forEach((el) => el.classList.toggle("on", el.dataset.go === k));
        rows().forEach(
          (r) =>
            (r.hidden =
              k === "due" && !r.textContent?.includes("Approval due")),
        );
        break;
      case "scope":
        open(
          "Current workspace",
          ["Q Auto • Doha showroom • Škoda. Sample workspace only."],
          2,
        );
        break;
      case "instructions":
        open("Workflow", flow[id - 1].slice(0, 3));
        break;
      case "help":
        open(
          "Explore the FLUX portal",
          [
            "Search UI01–UI56 or select a screen from the sidebar. Design previews reset on navigation. Open the connected demo to work with local cases.",
          ],
          57,
        );
        break;
      case "notes":
        if (screen)
          open(
            titles[id],
            [
              screen.block,
              "Services • " + screen.services.join(", "),
              "Records • " + screen.tables.join(", "),
              "Requirements • " + screen.req.join(", "),
            ],
            id === 39 ? 57 : id === 25 ? 58 : undefined,
          );
        else open(titles[id], ["Additional preview"], id === 57 ? 39 : 25);
        break;
      case "action":
        if (id === 2) return visit(0);
        if (screen)
          open(
            screen.btn,
            [
              flow[id - 1][2],
              "Design preview only. No transaction will be submitted.",
            ],
            next[id] || id + 1,
          );
        break;
      case "export":
        if (document.querySelector("table")) exportCSV();
        else open("Export", ["Open the report preview to choose fields."], 49);
        break;
    }
  }
  const hits = titles
    .map((title, i) => ({ title, i }))
    .filter(
      ({ title, i }) =>
        query !== null &&
        [title, screens[i - 1]?.module, screens[i - 1]?.ar]
          .join(" ")
          .toLowerCase()
          .includes(query),
    );
  return (
    <>
      <div
        id="root"
        key={revision}
        onClick={(e) => handle(e.target as Element)}
        onInput={(e) => {if(!(e.target as Element).closest(".fluxLive")) changed(e.target as HTMLInputElement)}}
      >
        {children}
      </div>

      <div id="results">
        {hits.map(({ title, i }) => (
          <Button key={i} onClick={() => visit(i)}>
            {title}
          </Button>
        ))}
        {query !== null && !hits.length && <p>No screens found</p>}
      </div>
      <dialog ref={dialog}>
        <h2>{info?.title}</h2>
        {info?.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <footer className="flex flex-wrap gap-2">
          <Button onClick={() => dialog.current?.close()}>Close</Button>
          <Button onClick={() => location.assign(demoPath(id))}>
            Open connected demo
          </Button>
          {info?.target != null && (
            <Button className="primary" onClick={() => visit(info.target!)}>
              Open {titles[info.target]}
            </Button>
          )}
        </footer>
      </dialog>
    </>
  );
}
