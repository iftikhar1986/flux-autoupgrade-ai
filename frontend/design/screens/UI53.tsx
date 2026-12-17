import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI53() {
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
        {"   ›   Configuration   ›   Policy versions"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icsettings"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Configuration "}
            <span className={"divider"}>{"|"}</span>
            {" Policy versions"}
          </h1>
          <small>{"UI53   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={53} />
        <main>
          <ScreenTabs />
          <Live primary id={53} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
