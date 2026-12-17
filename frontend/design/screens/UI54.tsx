import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI54() {
  return (
    <>
      <div className={"crumb"}>
        <Button
          className={"link"}
          data-go={"0"}
          title={"Home"}
          aria-label={"Home"}
        >
          {"Home"}
        </Button>
        {"   ›   Configuration   ›   Templates and settings"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icsettings"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Configuration "}
            <span className={"divider"}>{"|"}</span>
            {" Templates and settings"}
          </h1>
          <small>{"UI54   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={54} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={54}
            originalLabels={[
              "Template",
              "Language",
              "Revision",
              "Purpose",
              "Effective date",
              "Review",
            ]}
          />
        </main>
      </div>
    </>
  );
}
