import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI39() {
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
        {"   ›   Quotations   ›   Customer offer"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icfile-text"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Quotations "}
            <span className={"divider"}>{"|"}</span>
            {" Customer offer"}
          </h1>
          <small>{"UI39   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={39} />
        <main>
          <ScreenTabs />
          <Live primary id={39} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
