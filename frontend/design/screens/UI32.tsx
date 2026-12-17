import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI32() {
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
        {"   ›   Approvals   ›   Credit decision"}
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
            {" Credit decision"}
          </h1>
          <small>{"UI32   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={32} />
        <main>
          <ScreenTabs />
          <Live primary id={32} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
