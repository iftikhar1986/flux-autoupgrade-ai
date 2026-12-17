import { ScreenClose } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI16() {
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
        {"   ›   Management   ›   Conversion review"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icchart-column"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Management "}
            <span className={"divider"}>{"|"}</span>
            {" Conversion review"}
          </h1>
          <small>{"UI16   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={16} />
        <main>
          <Live primary id={16} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
