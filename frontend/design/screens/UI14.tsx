import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI14() {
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
        {"   ›   Permissions   ›   Scope and authority"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icshield-check"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Permissions "}
            <span className={"divider"}>{"|"}</span>
            {" Scope and authority"}
          </h1>
          <small>{"UI14   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={14} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={14}
            originalLabels={["Branch", "Brand", "Resource", "Credit ceiling"]}
          />
        </main>
      </div>
    </>
  );
}
