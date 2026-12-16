import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI46() {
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
        {"   ›   Documents   ›   Post and hand over"}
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
            {" Post and hand over"}
          </h1>
          <small>{"UI46   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={46} />
        <main>
          <ScreenTabs />
          <Live primary id={46} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
