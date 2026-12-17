import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI26() {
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
        {"   ›   Inspection   ›   Inspection sign-off"}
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
            {" Inspection sign-off"}
          </h1>
          <small>{"UI26   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={26} />
        <main>
          <ScreenTabs />
          <Live primary id={26} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
