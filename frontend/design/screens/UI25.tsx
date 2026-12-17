import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI25() {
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
        {"   ›   Inspection   ›   Guided inspection"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#iccamera"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Inspection "}
            <span className={"divider"}>{"|"}</span>
            {" Guided inspection"}
          </h1>
          <small>{"UI25   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={25} />
        <main>
          <ScreenTabs />
          <Live primary id={25} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
