import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI35() {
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
        {"   ›   Upgrade matching   ›   Replacement shortlist"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icarrow-left-right"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Upgrade matching "}
            <span className={"divider"}>{"|"}</span>
            {" Replacement shortlist"}
          </h1>
          <small>{"UI35   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={35} />
        <main>
          <ScreenTabs />
          <Live primary id={35} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
