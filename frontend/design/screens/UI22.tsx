import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI22() {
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
        {"   ›   Campaigns   ›   Campaign editor"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icmegaphone"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Campaigns "}
            <span className={"divider"}>{"|"}</span>
            {" Campaign editor"}
          </h1>
          <small>{"UI22   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={22} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={22}
            originalLabels={[
              "Branch",
              "Brand",
              "Start model year",
              "End model year",
              "From",
              "Through",
            ]}
          />
        </main>
      </div>
    </>
  );
}
