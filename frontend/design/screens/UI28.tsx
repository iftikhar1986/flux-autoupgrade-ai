import { ScreenClose, ScreenTabs } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI28() {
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
        {"   ›   AI review   ›   Finding decision"}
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
            {" Finding decision"}
          </h1>
          <small>{"UI28   /   Optional   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={28} />
        <main>
          <ScreenTabs />
          <Live primary id={28} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
