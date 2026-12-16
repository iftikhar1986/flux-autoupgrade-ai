import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI12() {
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
        {"   ›   Staff   ›   Membership and sessions"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icusers"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Staff "}
            <span className={"divider"}>{"|"}</span>
            {" Membership and sessions"}
          </h1>
          <small>{"UI12   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={12} />
        <main>
          <ScreenTabs />
          <Live primary id={12} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
