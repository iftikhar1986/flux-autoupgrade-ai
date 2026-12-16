import { ScreenClose } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI07() {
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
        {"   ›   Subscription and billing   ›   Subscription and usage"}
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
            {" Subscription and usage"}
          </h1>
          <small>{"UI07   /   Paid   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={7} />
        <main>
          <Live primary id={7} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
