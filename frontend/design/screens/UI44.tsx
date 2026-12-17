import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI44() {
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
        {"   ›   Workflow   ›   Exception recovery"}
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
            {" Exception recovery"}
          </h1>
          <small>{"UI44   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={44} />
        <main>
          <ScreenTabs />
          <Live primary id={44} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
