import { Button } from "@/components/ui/button";
export default function UI58() {
  return (
    <>
      <div className={"phone"}>
        <small>{"TR-1042   /   2022 Škoda Kodiaq"}</small>
        <h2>{"Guided inspection"}</h2>
        <p>{"Confirm all six views before signing."}</p>
        <div className={"two capture"}>
          <div className={"photo"}>
            <div>
              <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
                <use href={"#iccamera"} />
              </svg>
            </div>
            <b>{"Front"}</b>
            <p className={"ok"}>{"Saved"}</p>
            <Button data-photo="true">{"View"}</Button>
          </div>
          <div className={"photo"}>
            <div>
              <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
                <use href={"#iccamera"} />
              </svg>
            </div>
            <b>{"Rear"}</b>
            <p className={"ok"}>{"Saved"}</p>
            <Button data-photo="true">{"View"}</Button>
          </div>
          <div className={"photo"}>
            <div>
              <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
                <use href={"#iccamera"} />
              </svg>
            </div>
            <b>{"Left side"}</b>
            <p className={"ok"}>{"Saved"}</p>
            <Button data-photo="true">{"View"}</Button>
          </div>
          <div className={"photo"}>
            <div>
              <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
                <use href={"#iccamera"} />
              </svg>
            </div>
            <b>{"Right side"}</b>
            <p className={"warn"}>{"Retake"}</p>
            <Button data-photo="true">{"Retake"}</Button>
          </div>
          <div className={"photo"}>
            <div>
              <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
                <use href={"#iccamera"} />
              </svg>
            </div>
            <b>{"Odometer"}</b>
            <p className={"ok"}>{"Saved"}</p>
            <Button data-photo="true">{"View"}</Button>
          </div>
          <div className={"photo"}>
            <div>
              <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
                <use href={"#iccamera"} />
              </svg>
            </div>
            <b>{"Cabin"}</b>
            <p className={"warn"}>{"Pending"}</p>
            <Button data-photo="true">{"Capture"}</Button>
          </div>
        </div>
        <Button
          className={"primary"}
          data-go={"26"}
          title={"Review inspection"}
          aria-label={"Review inspection"}
        >
          {"Review inspection"}
        </Button>
      </div>
    </>
  );
}
