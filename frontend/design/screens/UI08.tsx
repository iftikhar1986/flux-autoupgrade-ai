import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI08() {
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
        {"   ›   Subscription and billing   ›   Billing reconciliation"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#iccredit-card"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Subscription and billing "}
            <span className={"divider"}>{"|"}</span>
            {" Billing reconciliation"}
          </h1>
          <small>{"UI08   /   Paid   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={8} />
        <main>
          <ScreenTabs />
          <Live primary id={8} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
