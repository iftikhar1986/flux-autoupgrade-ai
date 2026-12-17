import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI09() {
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
        {"   ›   Branches and brands   ›   Branch directory"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icnetwork"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Branches and brands "}
            <span className={"divider"}>{"|"}</span>
            {" Branch directory"}
          </h1>
          <small>{"UI09   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={9} />
        <main>
          <ScreenTabs />
          <Live primary id={9} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
