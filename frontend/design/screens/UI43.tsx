import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI43() {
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
        {"   ›   Workflow   ›   Case timeline"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icworkflow"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Workflow "}
            <span className={"divider"}>{"|"}</span>
            {" Case timeline"}
          </h1>
          <small>{"UI43   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={43} />
        <main>
          <ScreenTabs />
          <Live primary id={43} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
