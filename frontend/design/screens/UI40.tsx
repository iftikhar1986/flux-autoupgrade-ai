import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI40() {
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
        {"   ›   Quotations   ›   Offer response"}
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
            {" Offer response"}
          </h1>
          <small>{"UI40   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={40} />
        <main>
          <ScreenTabs />
          <Live primary id={40} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
