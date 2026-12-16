import { Button } from "@/components/ui/button";
export function ScreenClose() {
  return (
    <>
      <div className={"sp"} />
      <Button
        className={"flat"}
        data-go={"0"}
        title={"Close screen"}
        aria-label={"Close screen"}
      >
        <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
          <use href={"#icx"} />
        </svg>
      </Button>
    </>
  );
}
export function ScreenTabs({ label = "Overview" }: { label?: string }) {
  return (
    <div className={"tabs"}>
      <Button className={"on"} data-go={"backtab"}>
        {label}
      </Button>
      <Button data-go={"instructions"}>{"Workflow"}</Button>
      <Button data-go={"notes"}>{"Access & details"}</Button>
    </div>
  );
}
