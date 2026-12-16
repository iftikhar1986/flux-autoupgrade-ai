import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI18() {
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
        {"   ›   Customers   ›   Customer profile"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#iccontact"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Customers "}
            <span className={"divider"}>{"|"}</span>
            {" Customer profile"}
          </h1>
          <small>{"UI18   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={18} />
        <main>
          <ScreenTabs />
          <Live
            primary
            id={18}
            originalLabels={["Display name", "Contact", "Marketing"]}
          />
        </main>
      </div>
    </>
  );
}
