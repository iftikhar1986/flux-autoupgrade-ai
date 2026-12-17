import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI02() {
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
        {"   ›   Authentication   ›   Select workspace"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#ickey-round"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Authentication "}
            <span className={"divider"}>{"|"}</span>
            {" Select workspace"}
          </h1>
          <small>{"UI02   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={2} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={2}
            originalLabels={["Organization", "Branch", "Brand", "Role"]}
          />
        </main>
      </div>
    </>
  );
}
