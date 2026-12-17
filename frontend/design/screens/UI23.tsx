import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI23() {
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
        {"   ›   Trade-in cases   ›   Case queue"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icclipboard-list"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Trade-in cases "}
            <span className={"divider"}>{"|"}</span>
            {" Case queue"}
          </h1>
          <small>{"UI23   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={23} />
        <main>
          <ScreenTabs label="All cases" />
          <Live primary id={23} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
