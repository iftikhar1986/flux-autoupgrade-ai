import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI41() {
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
        {"   ›   Delivery   ›   Handover checklist"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#ictruck"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Delivery "}
            <span className={"divider"}>{"|"}</span>
            {" Handover checklist"}
          </h1>
          <small>{"UI41   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={41} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={41}
            originalLabels={[
              "Acceptance",
              "Transfer reference",
              "Settlement",
              "Proof",
              "Stock hold",
              "Handover",
            ]}
          />
        </main>
      </div>
    </>
  );
}
