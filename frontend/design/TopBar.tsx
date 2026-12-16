import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export default function TopBar({
  arabicPreview = false,
}: {
  arabicPreview?: boolean;
}) {
  return (
    <>
      <header>
        <div className={"row"}>
          <Button
            className={"flat"}
            data-go={"menu"}
            title={"menu"}
            aria-label={"menu"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icmenu"} />
            </svg>
          </Button>
          <Button className={"flat"} data-go={"0"}>
            <strong>
              {"FLUX "}
              <span className={"desktop"}>{"AutoUpgrade AI"}</span>
            </strong>
          </Button>
        </div>
        <div className={"search"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icsearch"} />
          </svg>
          <Input
            aria-label={"Find screens"}
            placeholder={
              arabicPreview
                ? "البحث في الخدمات"
                : "Search screens, services and trade-ins"
            }
            data-filter="find"
          />
        </div>
        <div className={"row"}>
          <div className={"row desktop"}>
            <Button
              className={"flat"}
              data-go={"47"}
              title={"bell"}
              aria-label={"bell"}
            >
              <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
                <use href={"#icbell"} />
              </svg>
            </Button>
            <Button
              className={"flat"}
              data-go={"53"}
              title={"settings"}
              aria-label={"settings"}
            >
              <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
                <use href={"#icsettings"} />
              </svg>
            </Button>
            <Button
              className={"flat"}
              data-go={"help"}
              title={"circle-help"}
              aria-label={"circle-help"}
            >
              <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
                <use href={"#iccircle-help"} />
              </svg>
            </Button>
            <span style={{ fontSize: "12px", lineHeight: "1.15" }}>
              {arabicPreview ? "Iftikhar" : "FLUX"}
              <br />
              {arabicPreview ? "Q Auto" : "Training"}
            </span>
          </div>
          <Button className={"flat avatar"} data-go={"2"}>
            {arabicPreview ? "IU" : "02"}
          </Button>
        </div>
      </header>
    </>
  );
}
