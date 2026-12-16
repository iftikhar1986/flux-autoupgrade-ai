import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI34() {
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
        {"   ›   Inventory   ›   Stock reservation"}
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
            {" Stock reservation"}
          </h1>
          <small>{"UI34   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={34} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={34}
            originalLabels={["Stock reference", "Case", "Hold until"]}
          />
        </main>
      </div>
    </>
  );
}
