import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI38() {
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
        {"   ›   Finance   ›   Installment calculator"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icwallet"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Finance "}
            <span className={"divider"}>{"|"}</span>
            {" Installment calculator"}
          </h1>
          <small>{"UI38   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={38} />
        <main>
          <ScreenTabs />
          <Live primary id={38} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
