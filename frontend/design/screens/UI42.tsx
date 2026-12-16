import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI42() {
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
        {"   ›   Delivery   ›   Resale outcome"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#ictruck"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Delivery "}
            <span className={"divider"}>{"|"}</span>
            {" Resale outcome"}
          </h1>
          <small>{"UI42   /   Optional   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={42} />
        <main>
          <ScreenTabs />
          <Live primary id={42} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
