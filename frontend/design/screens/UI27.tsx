import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SideBar from "@/design/SideBar";
export default function UI27() {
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
        {"   ›   AI review   ›   Suggested findings"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icsparkles"} />
          </svg>
        </span>
        <div>
          <h1>
            {"AI review "}
            <span className={"divider"}>{"|"}</span>
            {" Suggested findings"}
          </h1>
          <small>{"UI27   /   Optional   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={27} />
        <main>
          <ScreenTabs />
          <Live primary id={27} originalLabels={["Filter records"]} />
        </main>
      </div>
    </>
  );
}
