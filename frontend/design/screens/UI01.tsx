"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import VehicleArt from "../VehicleArt";

const ORGS = [
  { id: "gulf-auto", name: "Gulf Auto", arName: "غلف أوتو", idp: "Gulf Auto SSO (MFA required)", arIdp: "تسجيل الدخول الموحد لغلف أوتو (يتطلب التحقق الثنائي)" },
  { id: "harbour-motors", name: "Harbour Motors", arName: "هاربور موتورز", idp: "Harbour Identity Provider (MFA required)", arIdp: "مزود الهوية لهاربور (يتطلب التحقق الثنائي)" },
];

export default function UI01() {
  const [ar, setAr] = useState(false);
  const [org, setOrg] = useState(ORGS[0].id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    try {
      if (localStorage.getItem("flux_lang") === "ar") setAr(true);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.documentElement.lang = ar ? "ar" : "en";
    document.title = ar
      ? "UI01 · تسجيل دخول الموظفين | FLUX"
      : "UI01 · Staff sign-in | FLUX";
  }, [ar]);

  const toggleLanguage = () => {
    setAr((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("flux_lang", next ? "ar" : "en");
      } catch {}
      return next;
    });
  };

  const t = (en: string, ar_: string) => (ar ? ar_ : en);
  const selectedOrg = ORGS.find((o) => o.id === org) || ORGS[0];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");

    try {
      const res = await fetch("/api/v1/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Flux-Session": "cookie",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t("Invalid email or password.", "البريد الإلكتروني أو كلمة المرور غير صحيحة."));
        return;
      }

      const data = await res.json();
      sessionStorage.fluxLogin = JSON.stringify(data);
      sessionStorage.fluxRefs = JSON.stringify(
        Object.fromEntries(
          Object.entries(data).filter(
            ([k]) => !["token", "csrf", "actions"].includes(k),
          ),
        ),
      );
      router.push("/branch-overview");
    } catch {
      setError(t("Could not reach the server. Try again.", "تعذر الاتصال بالخادم. أعد المحاولة."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      <header>
        <strong dir="ltr">FLUX AutoUpgrade AI</strong>
        <button
          id="language"
          onClick={toggleLanguage}
          style={{
            background: "none",
            border: "1px solid rgba(255,255,255,0.4)",
            color: "white",
            padding: "4px 12px",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          {t("العربية", "English")}
        </button>
      </header>

      <main>
        <div className="panel">
          <aside>
            <div id="welcome">
              <small dir="ltr">FLUX AutoUpgrade AI</small>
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
            <h1>{t("Sign in", "تسجيل الدخول")}</h1>

            <form
              onSubmit={handleSubmit}
              dir={ar ? "rtl" : "ltr"}
              style={{ marginTop: 24 }}
            >
              <label style={{ display: "block", marginBottom: 16 }}>
                <span style={{ display: "block", marginBottom: 4, fontWeight: 500, fontSize: 14 }}>
                  {t("Organization", "المؤسسة")}
                </span>
                <select
                  name="organization"
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                  style={{
                    display: "block",
                    width: "100%",
                    height: 40,
                    padding: "0 10px",
                    border: "1px solid #94a3b8",
                    borderRadius: 4,
                    fontSize: 14,
                  }}
                >
                  {ORGS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {ar ? o.arName : o.name}
                    </option>
                  ))}
                </select>
              </label>

              <p className="info" style={{ fontSize: 13, marginBottom: 16 }}>
                {t(
                  `Identity provider: ${selectedOrg.idp}`,
                  `مزود الهوية: ${selectedOrg.arIdp}`,
                )}
              </p>

              <label style={{ display: "block", marginBottom: 16 }}>
                <span style={{ display: "block", marginBottom: 4, fontWeight: 500, fontSize: 14 }}>
                  {t("Email", "البريد الإلكتروني")}
                </span>
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  dir="ltr"
                  style={{
                    display: "block",
                    width: "100%",
                    height: 40,
                    padding: "0 10px",
                    border: "1px solid #94a3b8",
                    borderRadius: 4,
                    fontSize: 14,
                  }}
                />
              </label>

              <label style={{ display: "block", marginBottom: 24 }}>
                <span style={{ display: "block", marginBottom: 4, fontWeight: 500, fontSize: 14 }}>
                  {t("Password", "كلمة المرور")}
                </span>
                <input
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  style={{
                    display: "block",
                    width: "100%",
                    height: 40,
                    padding: "0 10px",
                    border: "1px solid #94a3b8",
                    borderRadius: 4,
                    fontSize: 14,
                  }}
                />
              </label>

              {error && (
                <p
                  role="alert"
                  style={{ color: "#c00", marginBottom: 16, fontSize: 14 }}
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                style={{
                  width: "100%",
                  height: 42,
                  background: busy ? "#5a9fd0" : "#0067ad",
                  color: "white",
                  border: "none",
                  borderRadius: 4,
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: busy ? "not-allowed" : "pointer",
                }}
              >
                {busy
                  ? t("Signing in…", "جارٍ تسجيل الدخول…")
                  : t("Sign in →", "تسجيل الدخول ←")}
              </button>
            </form>
          </article>
        </div>
      </main>
    </div>
  );
}
