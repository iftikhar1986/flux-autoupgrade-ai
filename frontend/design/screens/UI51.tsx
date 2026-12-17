import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI51() {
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
        {"   ›   Audit and privacy   ›   Audit history"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#ichistory"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Audit and privacy "}
            <span className={"divider"}>{"|"}</span>
            {" Audit history"}
          </h1>
          <small>{"UI51   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={51} />
        <main>
          <ScreenTabs />
          <Live primary id={51} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
