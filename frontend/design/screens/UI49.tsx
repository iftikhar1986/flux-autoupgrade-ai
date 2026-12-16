import { ScreenClose } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI49() {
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
        {"   ›   Reporting   ›   Performance report"}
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
            {" Performance report"}
          </h1>
          <small>{"UI49   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={49} />
        <main>
          <Live primary id={49} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
