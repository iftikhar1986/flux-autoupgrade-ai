import { useEffect, useRef, useState } from "react";
import { CarFront, ChartColumn, ClipboardList, Plus } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { ScreenContent } from "./screen-content";
import type { NavigationModel } from "./navigation";

const DEMO_ORGS = [
  { id: "gulf", en: "Gulf Auto", ar: "غلف أوتو", idp: "Gulf Auto SSO (MFA required)", arIdp: "تسجيل الدخول الموحد لغلف أوتو (يتطلب التحقق الثنائي)" },
  { id: "harbour", en: "Harbour Motors", ar: "هاربور موتورز", idp: "Harbour Identity Provider (MFA required)", arIdp: "مزود الهوية لهاربور (يتطلب التحقق الثنائي)" },
];

export function SignIn({
  artwork,
  role,
  roles,
  language,
  setLanguage,
  submit,
}: {
  artwork: string;
  role: number;
  roles: string[];
  language: string;
  setLanguage: (lang: string) => void;
  submit: () => void;
}) {
  const ar = language === "Arabic";
  const [orgId, setOrgId] = useState(DEMO_ORGS[0].id);
  const selectedOrg = DEMO_ORGS.find((o) => o.id === orgId) || DEMO_ORGS[0];

  useEffect(() => {
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.documentElement.lang = ar ? "ar" : "en";
    document.title = ar
      ? "UI01 · تسجيل دخول الموظفين | FLUX"
      : "UI01 · Staff sign-in | FLUX";
  }, [ar]);

  return (
    <div className="login" dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      <header>
        <div className="logo" dir="ltr">
          <i />
          <b>FLUX</b>
          <span>AutoUpgrade AI</span>
        </div>
        <span className="spacer" />
        {ar ? "صالة عرض الدوحة" : "Doha showroom"}
      </header>
      <div className="scene">
        <div className="eyebrow">
          {ar ? "عمليات الاستبدال  /  قطر" : "Trade-in operations \u00a0 / \u00a0 Qatar"}
        </div>
        <h1>
          {ar ? (
            <>
              استبدال المركبات
              <br />
              والترقية
            </>
          ) : (
            <>
              Vehicle trade-in
              <br />
              and upgrade
            </>
          )}
        </h1>
        <p>
          {ar
            ? "افحص المركبة وراجع قيمتها وأعد عرض ترقية لعميلك."
            : "Inspect the vehicle, review its value and prepare an upgrade offer for your customer."}
        </p>
        <ScreenContent markup={artwork} />
      </div>
      <form
        dir={ar ? "rtl" : "ltr"}
        lang={ar ? "ar" : "en"}
        className="signin"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="row spread">
          <span className="pill">
            {ar ? "البوابة التفاعلية · UI01" : "Interactive portal · UI01"}
          </span>
          <select
            aria-label="Sign-in language"
            style={{ width: "auto" }}
            value={ar ? "العربية" : "English"}
            onChange={(e) =>
              setLanguage(e.target.selectedIndex === 1 ? "Arabic" : "English")
            }
          >
            <option>English</option>
            <option>العربية</option>
          </select>
        </div>
        <h1 className="mt-4">{ar ? "مرحباً بعودتك" : "Welcome back"}</h1>
        <p className="muted">
          {ar
            ? "اختر المؤسسة واللغة للمتابعة عبر مزود الهوية."
            : "Select your organization and language to continue via your identity provider."}
        </p>
        <label>
          {ar ? "المؤسسة" : "Organization"}
          <select
            id="orgSelect"
            value={orgId}
            onChange={(e) => setOrgId(e.target.value)}
          >
            {DEMO_ORGS.map((o) => (
              <option key={o.id} value={o.id}>
                {ar ? o.ar : o.en}
              </option>
            ))}
          </select>
        </label>
        <div className="note" style={{ marginTop: 8 }}>
          {ar ? `مزود الهوية: ${selectedOrg.arIdp}` : `Identity provider: ${selectedOrg.idp}`}
        </div>
        <label>
          {ar ? "الدور التجريبي" : "Demo role"}
          <select id="who" defaultValue={role}>
            {roles.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {ar ? "البريد الإلكتروني" : "Email"}
          <Input
            id="mail"
            type="email"
            autoComplete="off"
            required
            dir="ltr"
          />
        </label>
        <label>
          {ar ? "كلمة المرور" : "Password"}
          <Input
            id="pw"
            type="password"
            autoComplete="off"
            required
          />
        </label>
        <p id="error" className="err" role="alert" />
        <Button type="submit" className="primary">
          {ar ? "تسجيل الدخول ←" : "Sign in →"}
        </Button>
        <small>
          {ar
            ? "حساب تجريبي. استخدم بيانات وهمية فقط."
            : "Simulated sign-in only. Use fictional data. Sign-out keeps saved cases on this device."}
        </small>
      </form>
    </div>
  );
}
export function CommandBar({
  page,
  nav,
  guide,
  newCase,
}: {
  page: number;
  nav: NavigationModel;
  guide: string[];
  newCase: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const group = nav.groups.filter(([n]) => page >= n).at(-1)?.[1];
  return (
    <>
      <div className="crumb">
        <Button className="link" onClick={() => nav.go(15)}>
          Home
        </Button>{" "}
        › {group} › UI{String(page).padStart(2, "0")}
      </div>
      <div className="bar">
        <div className="row">
          <span className="titleIcon">
            <CarFront size={24} />
          </span>
          <div>
            <h1 id="screenTitle">{nav.titles[page]}</h1>
            <small>
              {nav.branch} · {nav.brand}
            </small>
          </div>
        </div>
        <Button onClick={() => nav.go(2)}>Switch workspace</Button>
      </div>
      <div className="command">
        <Button onClick={newCase}>
          <Plus />
          New trade-in
        </Button>
        <Button onClick={() => nav.go(23)}>
          <ClipboardList />
          Case queue
        </Button>
        <Button onClick={() => nav.go(15)}>
          <ChartColumn />
          Overview
        </Button>
        <Button onClick={() => nav.go(47)}>My inbox</Button>
        <Button onClick={() => ref.current?.showModal()}>Screen guide</Button>
        <small>UI01 – UI56 &nbsp; / &nbsp; Simulation</small>
      </div>
      <dialog ref={ref} aria-label="Screen guide">
        <h2>{nav.titles[page]}</h2>
        {guide.map((text, i) => (
          <section key={i}>
            <h3>{["Purpose", "What to check", "Next action", "Example"][i]}</h3>
            <p>{text}</p>
          </section>
        ))}
        <Button onClick={() => ref.current?.close()}>Close</Button>
      </dialog>
    </>
  );
}
