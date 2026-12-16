import { useEffect, useState, useRef } from "react";
import { Search, Menu, Bell, LogOut } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
export type NavigationModel = {
  groups: [number, string][];
  titles: string[];
  branch: string;
  brand: string;
  tenant: string;
  role: number;
  roles: string[];
  cases: string[];
  chooseCase: (i: number) => void;
  navigate: (i: number) => void;
  go: (i: number) => void;
  toggle: () => void;
  filterNav: (q: string) => void;
  switchDemo: (i: number) => void;
  resetAll: () => void;
};
function PortalSearch({ nav }: { nav: NavigationModel }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape") setQuery("");
    }
    function outside(e: MouseEvent) {
      if (!(e.target as Element).closest(".search")) setQuery("");
    }
    document.addEventListener("keydown", keys);
    document.addEventListener("click", outside);
    return () => {
      document.removeEventListener("keydown", keys);
      document.removeEventListener("click", outside);
    };
  }, []);
  const hits = [
    ...nav.titles.map((v, i) => ({
      name: i ? "UI" + String(i).padStart(2, "0") + "  " + v : "",
      open: () => nav.navigate(i),
    })),
    ...nav.cases.map((name, i) => ({ name, open: () => nav.chooseCase(i) })),
  ].filter(
    (x) =>
      query.trim() &&
      x.name &&
      x.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="search">
      <Search className="ico" />
      <Input
        id="global"
        ref={input}
        type="search"
        aria-label="Global search"
        placeholder="Search screens, cases, vehicles   (Ctrl + K)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") hits[0]?.open();
        }}
      />
      <div id="hits">
        {hits.map((x, i) => (
          <Button key={i} onClick={x.open}>
            {x.name}
          </Button>
        ))}
        {query && !hits.length && <p>No results</p>}
      </div>
    </div>
  );
}
export function Navigation({
  nav,
  page,
}: {
  nav: NavigationModel;
  page: number;
}) {
  return (
    <>
      <header>
        <Button id="menu" aria-label="Toggle navigation" onClick={nav.toggle}>
          <Menu size={18} />
        </Button>
        <div className="logo">
          <i />
          <b>FLUX</b>
          <span>AutoUpgrade AI</span>
        </div>
        <PortalSearch nav={nav} />
        <Badge className="badge">Local demo</Badge>
        <Button aria-label="Inbox" onClick={() => nav.go(47)}>
          <Bell size={17} />
        </Button>
        <select
          aria-label="Simulated role"
          value={nav.role}
          onChange={(e) => nav.switchDemo(+e.target.value)}
        >
          {nav.roles.map((r, i) => (
            <option key={r} value={i}>
              {r}
            </option>
          ))}
        </select>
        <Button aria-label="Sign out" onClick={() => nav.go(1)}>
          <LogOut size={17} />
        </Button>
      </header>
      <aside>
        <div className="tenant">
          {nav.tenant}
          <small>
            {nav.branch} · {nav.brand}
          </small>
        </div>
        <Input
          type="search"
          placeholder="Filter 56 screens"
          aria-label="Filter navigation"
          onChange={(e) => nav.filterNav(e.target.value)}
        />
        {nav.groups.map(([start, title], j) => {
          const end = nav.groups[j + 1]?.[0] ?? 57;
          return (
            <details key={start} open={page >= start && page < end}>
              <summary>{title}</summary>
              {nav.titles.map((name, i) =>
                i >= start && i < end ? (
                  <Button
                    key={i}
                    aria-current={page === i ? "page" : undefined}
                    className={page === i ? "active" : ""}
                    onClick={() => nav.navigate(i)}
                  >
                    <small>UI{String(i).padStart(2, "0")}</small>
                    {name}
                  </Button>
                ) : null,
              )}
            </details>
          );
        })}
        <hr />
        <Button className="link" onClick={nav.resetAll}>
          Reset demo
        </Button>
      </aside>
    </>
  );
}
