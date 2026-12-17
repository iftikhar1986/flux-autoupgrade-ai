import { ScreenClose } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI56() {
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
        {"   ›   Integration management   ›   Reconciliation results"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icupload"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Integration management "}
            <span className={"divider"}>{"|"}</span>
            {" Reconciliation results"}
          </h1>
          <small>{"UI56   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={56} />
        <main>
          <Live primary id={56} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
