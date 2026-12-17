import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI20() {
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
        {"   ›   Vehicles   ›   Vehicle details"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#iccar"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Vehicles "}
            <span className={"divider"}>{"|"}</span>
            {" Vehicle details"}
          </h1>
          <small>{"UI20   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={20} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={20}
            originalLabels={[
              "Model and trim",
              "Model year",
              "Odometer",
              "Service history",
              "Accident history",
            ]}
          />
        </main>
      </div>
    </>
  );
}
