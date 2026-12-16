import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI04() {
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
        {"   ›   Platform overview   ›   Worker diagnostics"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icactivity"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Platform overview "}
            <span className={"divider"}>{"|"}</span>
            {" Worker diagnostics"}
          </h1>
          <small>{"UI04   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={4} />
        <main>
          <ScreenTabs />
          <Live primary id={4} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
