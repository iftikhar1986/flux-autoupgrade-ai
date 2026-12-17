import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI50() {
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
        {"   ›   Reporting   ›   Export history"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icchart-pie"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Reporting "}
            <span className={"divider"}>{"|"}</span>
            {" Export history"}
          </h1>
          <small>{"UI50   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={50} />
        <main>
          <ScreenTabs />
          <Live primary id={50} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
