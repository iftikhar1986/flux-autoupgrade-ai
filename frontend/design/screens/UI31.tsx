import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI31() {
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
        {"   ›   Approvals   ›   Approval inbox"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icstamp"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Approvals "}
            <span className={"divider"}>{"|"}</span>
            {" Approval inbox"}
          </h1>
          <small>{"UI31   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={31} />
        <main>
          <ScreenTabs />
          <Live primary id={31} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
