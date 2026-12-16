import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI33() {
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
        {"   ›   Inventory   ›   Available stock"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icwarehouse"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Inventory "}
            <span className={"divider"}>{"|"}</span>
            {" Available stock"}
          </h1>
          <small>{"UI33   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={33} />
        <main>
          <ScreenTabs />
          <Live primary id={33} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
