import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI29() {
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
        {"   ›   Valuation   ›   Market reference"}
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
            {" Market reference"}
          </h1>
          <small>{"UI29   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={29} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={29}
            originalLabels={[
              "Comparable",
              "Trim",
              "Source",
              "Reference date",
              "Amount",
              "Use permitted",
            ]}
          />
        </main>
      </div>
    </>
  );
}
