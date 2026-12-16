import { Button } from "@/components/ui/button";
export default function Rail() {
  return (
    <>
      <div className={"rail"}>
        <Button
          className={"flat"}
          data-go={"24"}
          title={"Trade-in application"}
          aria-label={"Trade-in application"}
        >
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#icplus"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"0"}
          title={"Home"}
          aria-label={"Home"}
        >
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#ichouse"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"15"}
          title={"Branch overview"}
          aria-label={"Branch overview"}
        >
          <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
            <use href={"#iclayout-dashboard"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"23"}
          title={"Case queue"}
          aria-label={"Case queue"}
        >
          <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
            <use href={"#icclipboard-list"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"17"}
          title={"Customer search"}
          aria-label={"Customer search"}
        >
          <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
            <use href={"#icusers"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"19"}
          title={"Vehicle registry"}
          aria-label={"Vehicle registry"}
        >
          <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
            <use href={"#iccar"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"25"}
          title={"Guided inspection"}
          aria-label={"Guided inspection"}
        >
          <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
            <use href={"#iccamera"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"30"}
          title={"Valuation worksheet"}
          aria-label={"Valuation worksheet"}
        >
          <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
            <use href={"#iccalculator"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"31"}
          title={"Approval inbox"}
          aria-label={"Approval inbox"}
        >
          <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
            <use href={"#icstamp"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"33"}
          title={"Available stock"}
          aria-label={"Available stock"}
        >
          <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
            <use href={"#icwarehouse"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"39"}
          title={"Customer offer"}
          aria-label={"Customer offer"}
        >
          <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
            <use href={"#icfile-text"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"49"}
          title={"Performance report"}
          aria-label={"Performance report"}
        >
          <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
            <use href={"#icchart-column"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"51"}
          title={"Audit history"}
          aria-label={"Audit history"}
        >
          <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
            <use href={"#ichistory"} />
          </svg>
        </Button>
        <Button
          className={"flat"}
          data-go={"53"}
          title={"Policy versions"}
          aria-label={"Policy versions"}
        >
          <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
            <use href={"#icsettings"} />
          </svg>
        </Button>
      </div>
    </>
  );
}
