import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI52() {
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
        {"   ›   Audit and privacy   ›   Retention review"}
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
            {" Retention review"}
          </h1>
          <small>{"UI52   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={52} />
        <main>
          <ScreenTabs />
          <Live primary id={52} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
