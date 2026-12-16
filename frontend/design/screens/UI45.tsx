import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI45() {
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
        {"   ›   Documents   ›   Document centre"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icfiles"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Documents "}
            <span className={"divider"}>{"|"}</span>
            {" Document centre"}
          </h1>
          <small>{"UI45   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={45} />
        <main>
          <ScreenTabs />
          <Live primary id={45} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
