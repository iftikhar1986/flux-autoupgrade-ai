import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI48() {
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
        {"   ›   Notifications   ›   Incident review"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icbell"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Notifications "}
            <span className={"divider"}>{"|"}</span>
            {" Incident review"}
          </h1>
          <small>{"UI48   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={48} />
        <main>
          <ScreenTabs />
          <Live primary id={48} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
