"use client";
import { SignIn, CommandBar } from "./workspace";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Navigation, type NavigationModel } from "./navigation";
import { ScreenContent } from "./screen-content";
import { createPortal } from "@/lib/engine";
type View = {
  page: number;
  body: string;
  context: string;
  toolbar: { guide: string[]; newCase: () => void };
  role: number;
  roles: string[];
  language: string;
  setLanguage: (lang: string) => void;
  signIn: () => void;
  storage: boolean;
  nav: NavigationModel;
};
export default function Portal() {
  const [view, setView] = useState<(View & { revision: number }) | null>(null);
  useEffect(() => {
    let stop: (() => void) | undefined;
    const t = setTimeout(() => {
      let revision = 0;
      stop = createPortal((v: View) =>
        flushSync(() => setView({ ...v, revision: ++revision })),
      );
    }, 0);
    return () => {
      clearTimeout(t);
      stop?.();
    };
  }, []);
  return (
    <>
      <div id="app" key={view?.revision}>
        {!view ? (
          <div
            role="status"
            className="grid min-h-screen place-items-center text-lg font-semibold text-sky-800"
          >
            Loading FLUX AutoUpgrade AI…
          </div>
        ) : view.page === 1 ? (
          <SignIn
            artwork={view.body}
            roles={view.roles}
            role={view.role}
            language={view.language}
            setLanguage={view.setLanguage}
            submit={view.signIn}
          />
        ) : (
          <>
            <Navigation nav={view.nav} page={view.page} />
            <main>
              <CommandBar page={view.page} nav={view.nav} {...view.toolbar} />
              <ScreenContent markup={view.context} />
              <div id="body">
                <ScreenContent markup={view.body} />
              </div>
              <footer>
                FLUX AutoUpgrade AI · Synthetic data only ·{" "}
                {view.storage ? "Local browser storage" : "In-memory session"} ·
                No live messages, payments or AI inference.
              </footer>
            </main>
          </>
        )}
      </div>
      <div id="toast" role="status" />
      <dialog id="pop" aria-label="Details" />
    </>
  );
}
