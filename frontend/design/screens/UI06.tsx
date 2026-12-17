import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI06() {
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
        {"   ›   Tenant management   ›   Tenant profile"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icbuilding-2"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Tenant management "}
            <span className={"divider"}>{"|"}</span>
            {" Tenant profile"}
          </h1>
          <small>{"UI06   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={6} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={6}
            originalLabels={["Display name", "Access", "Feature"]}
          />
        </main>
      </div>
    </>
  );
}
