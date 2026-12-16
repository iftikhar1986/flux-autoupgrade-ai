"use client";
import Live from "../Live";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import VehicleArt from "../VehicleArt";
import { copy } from "../signin-copy";
export default function UI01() {
  const [ar, setAr] = useState(false),
    [state, set] = useState(0),
    [org, choose] = useState(false),
    [invalid, fail] = useState(false);
  const { titles, messages } = copy(ar),
    router = useRouter();
  const t = (a: string, b: string) => (ar ? b : a);
  useEffect(() => {
    const el = document.documentElement;
    el.lang = t("en", "ar");
    el.dir = t("ltr", "rtl");
    return () => {
      el.lang = "en";
      el.dir = "ltr";
    };
  }, [ar]);
  function reset() {
    choose(false);
    fail(false);
    set(0);
  }
  return (
    <>
      <header>
        <strong dir="ltr">FLUX AutoUpgrade AI</strong>
        <Button id="language" onClick={() => setAr(!ar)}>
          {t("العربية", "English")}
        </Button>
      </header>
      <main>
        <div className="panel">
          <aside>
            <div id="welcome">
              <small>UI01　/　FLUX</small>
              <h2>{t("Dealership workspace", "مساحة عمل الوكالة")}</h2>
              <p>
                {t(
                  "Review trade-ins, compare upgrade costs and follow approvals.",
                  "راجع طلبات الاستبدال وقارن تكاليف الترقية وتابع الموافقات.",
                )}
              </p>
            </div>
            <VehicleArt />
          </aside>
          <article id="card" style={{ overflow: "auto", maxHeight: "78vh" }}>
            <h1>{t("Staff sign-in", "تسجيل دخول الموظفين")}</h1>
            <Live id={1} primary />
          </article>
        </div>
      </main>
    </>
  );
}
