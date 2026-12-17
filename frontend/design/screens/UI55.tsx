import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI55() {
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
        {"   ›   Integration management   ›   Controlled imports"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icupload"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Integration management "}
            <span className={"divider"}>{"|"}</span>
            {" Controlled imports"}
          </h1>
          <small>{"UI55   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={55} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={55}
            originalLabels={["Source", "File", "Encoding", "Mode"]}
          />
        </main>
      </div>
    </>
  );
}
