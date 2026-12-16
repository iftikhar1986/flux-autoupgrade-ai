import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI05() {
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
        {"   ›   Tenant management   ›   Dealership directory"}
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
            {" Dealership directory"}
          </h1>
          <small>{"UI05   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={5} />
        <main>
          <ScreenTabs />
          <Live primary id={5} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
