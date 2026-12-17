import { ScreenClose } from "../ScreenControls";
import Live from "../Live";
import { Button } from "@/components/ui/button";
import SideBar from "@/design/SideBar";
export default function UI03() {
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
        {"   ›   Platform overview   ›   Platform health"}
      </div>
      <div className={"heading"}>
        <span className={"badge"}>
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icactivity"} />
          </svg>
        </span>
        <div>
          <h1>
            {"Platform overview "}
            <span className={"divider"}>{"|"}</span>
            {" Platform health"}
          </h1>
          <small>{"UI03   /   Pilot   •   Training database"}</small>
        </div>
        <ScreenClose />
      </div>
      <div className={"body"}>
        <SideBar screen={3} />
        <main>
          <Live primary id={3} originalLabels={[]} />
        </main>
      </div>
    </>
  );
}
