import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI30() {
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
        {"   ›   Valuation   ›   Valuation worksheet"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#iccalculator"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Valuation "}
            <span className={"divider"}>{"|"}</span>
            {" Valuation worksheet"}
          </h1>
          <small>{"UI30   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={30} />
        <main>
          <ScreenTabs />
          <Live primary id={30} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
