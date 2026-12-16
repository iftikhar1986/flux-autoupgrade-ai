import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI37() {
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
        {"   ›   Finance   ›   Settlement review"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icwallet"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Finance "}
            <span className={"divider"}>{"|"}</span>
            {" Settlement review"}
          </h1>
          <small>{"UI37   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={37} />
        <main>
          <ScreenTabs />
          <Live primary id={37} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
