import { Button } from "@/components/ui/button";
import TopBar from "../TopBar";
import Rail from "../Rail";
export default function UI57() {
  return (
    <>
      <div
        dir={"rtl"}
        lang={"ar"}
        style={{ fontFamily: "Segoe UI,Noto Sans Arabic,Arial" }}
      >
        <TopBar arabicPreview />
        <div className={"shell"}>
          <Rail />
          <div className={"work"}>
            <div className={"heading"}>
              <h1>{"عروض الأسعار | عرض الاستبدال"}</h1>
            </div>
            <div className={"body"}>
              <aside>
                <Button
                  className={"nav"}
                  data-go={"0"}
                  title={"الرئيسية"}
                  aria-label={"الرئيسية"}
                >
                  <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
                    <use href={"#icfile-text"} />
                  </svg>
                  {"الرئيسية"}
                </Button>
                <Button
                  className={"nav"}
                  data-go={"23"}
                  title={"طلبات الاستبدال"}
                  aria-label={"طلبات الاستبدال"}
                >
                  <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
                    <use href={"#icfile-text"} />
                  </svg>
                  {"طلبات الاستبدال"}
                </Button>
                <Button
                  className={"nav"}
                  data-go={"25"}
                  title={"الفحص"}
                  aria-label={"الفحص"}
                >
                  <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
                    <use href={"#icfile-text"} />
                  </svg>
                  {"الفحص"}
                </Button>
                <Button
                  className={"nav"}
                  data-go={"30"}
                  title={"التقييم"}
                  aria-label={"التقييم"}
                >
                  <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
                    <use href={"#icfile-text"} />
                  </svg>
                  {"التقييم"}
                </Button>
                <Button
                  className={"nav"}
                  data-go={"32"}
                  title={"الموافقة"}
                  aria-label={"الموافقة"}
                >
                  <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
                    <use href={"#icfile-text"} />
                  </svg>
                  {"الموافقة"}
                </Button>
                <Button
                  className={"nav"}
                  data-go={"39"}
                  title={"عرض الاستبدال"}
                  aria-label={"عرض الاستبدال"}
                >
                  <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
                    <use href={"#icfile-text"} />
                  </svg>
                  {"عرض الاستبدال"}
                </Button>
                <Button
                  className={"nav"}
                  data-go={"41"}
                  title={"تسليم المركبة"}
                  aria-label={"تسليم المركبة"}
                >
                  <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
                    <use href={"#icfile-text"} />
                  </svg>
                  {"تسليم المركبة"}
                </Button>
              </aside>
              <main>
                <div className={"tools"}>
                  <Button
                    className={"flat"}
                    data-go={"39"}
                    title={"النسخة الإنجليزية"}
                    aria-label={"النسخة الإنجليزية"}
                  >
                    <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
                      <use href={"#icfile-text"} />
                    </svg>
                    {"النسخة الإنجليزية"}
                  </Button>
                </div>
                <div className={"formgrid"}>
                  <div>
                    <h2>{"تفاصيل العرض بالريال القطري"}</h2>
                    <div className={"field"}>
                      {"سعر السيارة الجديدة"}
                      <b dir={"ltr"}>{"110,500"}</b>
                    </div>
                    <div className={"field"}>
                      {"قيمة الاستبدال"}
                      <b dir={"ltr"}>{"−59,800"}</b>
                    </div>
                    <div className={"field"}>
                      {"مكافأة الحملة"}
                      <b dir={"ltr"}>{"−1,100"}</b>
                    </div>
                    <div className={"field"}>
                      {"الخصم"}
                      <b dir={"ltr"}>{"−700"}</b>
                    </div>
                    <div className={"field"}>
                      {"التسوية والرسوم"}
                      <b dir={"ltr"}>{"0"}</b>
                    </div>
                    <div className={"field"}>
                      {"المبلغ المستحق"}
                      <b dir={"ltr"}>{"48,900"}</b>
                    </div>
                    <footer>
                      <Button
                        className={"primary"}
                        data-go={"45"}
                        title={"معاينة النسختين"}
                        aria-label={"معاينة النسختين"}
                      >
                        {"معاينة النسختين"}
                      </Button>
                    </footer>
                  </div>
                  <div className={"side"}>
                    <h2>{"مراجعة العرض"}</h2>
                    <p>
                      {"الطلب "}
                      <bdi>{"TR-1042"}</bdi>
                    </p>
                    <div className={"info"}>
                      {
                        "تحقق من تطابق المبالغ والشروط وتاريخ انتهاء العرض في النسختين قبل الإصدار."
                      }
                    </div>
                  </div>
                </div>
              </main>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
