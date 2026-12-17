import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export default function SideBar({ screen }: { screen: number }) {
  return (
    <>
      <aside>
        <Input
          placeholder={"Filter navigation"}
          aria-label={"Filter navigation"}
          data-filter="filterNav"
        />
        <Button
          className={screen === 0 ? "nav active" : "nav"}
          data-go={"0"}
          title={"Home"}
          aria-label={"Home"}
        >
          <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
            <use href={"#ichouse"} />
          </svg>
          {"Home"}
        </Button>
        <details open={[15, 16, 47, 49, 50].includes(screen)}>
          <summary>{"Workspace"}</summary>
          <Button
            className={screen === 15 ? "nav active" : "nav"}
            data-go={"15"}
            title={"Branch overview"}
            aria-label={"Branch overview"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icchart-column"} />
            </svg>
            {"Branch overview"}
          </Button>
          <Button
            className={screen === 16 ? "nav active" : "nav"}
            data-go={"16"}
            title={"Conversion review"}
            aria-label={"Conversion review"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icchart-column"} />
            </svg>
            {"Conversion review"}
          </Button>
          <Button
            className={screen === 47 ? "nav active" : "nav"}
            data-go={"47"}
            title={"My inbox"}
            aria-label={"My inbox"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icbell"} />
            </svg>
            {"My inbox"}
          </Button>
          <Button
            className={screen === 49 ? "nav active" : "nav"}
            data-go={"49"}
            title={"Performance report"}
            aria-label={"Performance report"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#icchart-pie"} />
            </svg>
            {"Performance report"}
          </Button>
          <Button
            className={screen === 50 ? "nav active" : "nav"}
            data-go={"50"}
            title={"Export history"}
            aria-label={"Export history"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#icchart-pie"} />
            </svg>
            {"Export history"}
          </Button>
        </details>
        <details
          open={[15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 49, 50].includes(
            screen,
          )}
        >
          <summary>{"Trade-in"}</summary>
          <Button
            className={screen === 17 ? "nav active" : "nav"}
            data-go={"17"}
            title={"Customer search"}
            aria-label={"Customer search"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#iccontact"} />
            </svg>
            {"Customer search"}
          </Button>
          <Button
            className={screen === 18 ? "nav active" : "nav"}
            data-go={"18"}
            title={"Customer profile"}
            aria-label={"Customer profile"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#iccontact"} />
            </svg>
            {"Customer profile"}
          </Button>
          <Button
            className={screen === 19 ? "nav active" : "nav"}
            data-go={"19"}
            title={"Vehicle registry"}
            aria-label={"Vehicle registry"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#iccar"} />
            </svg>
            {"Vehicle registry"}
          </Button>
          <Button
            className={screen === 20 ? "nav active" : "nav"}
            data-go={"20"}
            title={"Vehicle details"}
            aria-label={"Vehicle details"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#iccar"} />
            </svg>
            {"Vehicle details"}
          </Button>
          <Button
            className={screen === 21 ? "nav active" : "nav"}
            data-go={"21"}
            title={"Campaign directory"}
            aria-label={"Campaign directory"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#icmegaphone"} />
            </svg>
            {"Campaign directory"}
          </Button>
          <Button
            className={screen === 22 ? "nav active" : "nav"}
            data-go={"22"}
            title={"Campaign editor"}
            aria-label={"Campaign editor"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#icmegaphone"} />
            </svg>
            {"Campaign editor"}
          </Button>
          <Button
            className={screen === 23 ? "nav active" : "nav"}
            data-go={"23"}
            title={"Case queue"}
            aria-label={"Case queue"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icclipboard-list"} />
            </svg>
            {"Case queue"}
          </Button>
          <Button
            className={screen === 24 ? "nav active" : "nav"}
            data-go={"24"}
            title={"Trade-in application"}
            aria-label={"Trade-in application"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icclipboard-list"} />
            </svg>
            {"Trade-in application"}
          </Button>
        </details>
        <details open={[25, 26, 27, 28, 29, 30, 31, 32].includes(screen)}>
          <summary>{"Inspection & pricing"}</summary>
          <Button
            className={screen === 25 ? "nav active" : "nav"}
            data-go={"25"}
            title={"Guided inspection"}
            aria-label={"Guided inspection"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#iccamera"} />
            </svg>
            {"Guided inspection"}
          </Button>
          <Button
            className={screen === 26 ? "nav active" : "nav"}
            data-go={"26"}
            title={"Inspection sign-off"}
            aria-label={"Inspection sign-off"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#iccamera"} />
            </svg>
            {"Inspection sign-off"}
          </Button>
          <Button
            className={screen === 27 ? "nav active" : "nav"}
            data-go={"27"}
            title={"Suggested findings"}
            aria-label={"Suggested findings"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icsparkles"} />
            </svg>
            {"Suggested findings"}
          </Button>
          <Button
            className={screen === 28 ? "nav active" : "nav"}
            data-go={"28"}
            title={"Finding decision"}
            aria-label={"Finding decision"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icsparkles"} />
            </svg>
            {"Finding decision"}
          </Button>
          <Button
            className={screen === 29 ? "nav active" : "nav"}
            data-go={"29"}
            title={"Market reference"}
            aria-label={"Market reference"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#iccalculator"} />
            </svg>
            {"Market reference"}
          </Button>
          <Button
            className={screen === 30 ? "nav active" : "nav"}
            data-go={"30"}
            title={"Valuation worksheet"}
            aria-label={"Valuation worksheet"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#iccalculator"} />
            </svg>
            {"Valuation worksheet"}
          </Button>
          <Button
            className={screen === 31 ? "nav active" : "nav"}
            data-go={"31"}
            title={"Approval inbox"}
            aria-label={"Approval inbox"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icstamp"} />
            </svg>
            {"Approval inbox"}
          </Button>
          <Button
            className={screen === 32 ? "nav active" : "nav"}
            data-go={"32"}
            title={"Credit decision"}
            aria-label={"Credit decision"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icstamp"} />
            </svg>
            {"Credit decision"}
          </Button>
        </details>
        <details open={[33, 34, 35, 36, 37, 38].includes(screen)}>
          <summary>{"Stock & upgrade"}</summary>
          <Button
            className={screen === 33 ? "nav active" : "nav"}
            data-go={"33"}
            title={"Available stock"}
            aria-label={"Available stock"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#icwarehouse"} />
            </svg>
            {"Available stock"}
          </Button>
          <Button
            className={screen === 34 ? "nav active" : "nav"}
            data-go={"34"}
            title={"Stock reservation"}
            aria-label={"Stock reservation"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#icwarehouse"} />
            </svg>
            {"Stock reservation"}
          </Button>
          <Button
            className={screen === 35 ? "nav active" : "nav"}
            data-go={"35"}
            title={"Replacement shortlist"}
            aria-label={"Replacement shortlist"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icarrow-left-right"} />
            </svg>
            {"Replacement shortlist"}
          </Button>
          <Button
            className={screen === 36 ? "nav active" : "nav"}
            data-go={"36"}
            title={"Option comparison"}
            aria-label={"Option comparison"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icarrow-left-right"} />
            </svg>
            {"Option comparison"}
          </Button>
          <Button
            className={screen === 37 ? "nav active" : "nav"}
            data-go={"37"}
            title={"Settlement review"}
            aria-label={"Settlement review"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#icwallet"} />
            </svg>
            {"Settlement review"}
          </Button>
          <Button
            className={screen === 38 ? "nav active" : "nav"}
            data-go={"38"}
            title={"Installment calculator"}
            aria-label={"Installment calculator"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#icwallet"} />
            </svg>
            {"Installment calculator"}
          </Button>
        </details>
        <details open={[39, 40, 41, 42, 43, 44, 45, 46].includes(screen)}>
          <summary>{"Offers & delivery"}</summary>
          <Button
            className={screen === 39 ? "nav active" : "nav"}
            data-go={"39"}
            title={"Customer offer"}
            aria-label={"Customer offer"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icfile-text"} />
            </svg>
            {"Customer offer"}
          </Button>
          <Button
            className={screen === 40 ? "nav active" : "nav"}
            data-go={"40"}
            title={"Offer response"}
            aria-label={"Offer response"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icfile-text"} />
            </svg>
            {"Offer response"}
          </Button>
          <Button
            className={screen === 41 ? "nav active" : "nav"}
            data-go={"41"}
            title={"Handover checklist"}
            aria-label={"Handover checklist"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#ictruck"} />
            </svg>
            {"Handover checklist"}
          </Button>
          <Button
            className={screen === 42 ? "nav active" : "nav"}
            data-go={"42"}
            title={"Resale outcome"}
            aria-label={"Resale outcome"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#ictruck"} />
            </svg>
            {"Resale outcome"}
          </Button>
          <Button
            className={screen === 43 ? "nav active" : "nav"}
            data-go={"43"}
            title={"Case timeline"}
            aria-label={"Case timeline"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icworkflow"} />
            </svg>
            {"Case timeline"}
          </Button>
          <Button
            className={screen === 44 ? "nav active" : "nav"}
            data-go={"44"}
            title={"Exception recovery"}
            aria-label={"Exception recovery"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icworkflow"} />
            </svg>
            {"Exception recovery"}
          </Button>
          <Button
            className={screen === 45 ? "nav active" : "nav"}
            data-go={"45"}
            title={"Document centre"}
            aria-label={"Document centre"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#icfiles"} />
            </svg>
            {"Document centre"}
          </Button>
          <Button
            className={screen === 46 ? "nav active" : "nav"}
            data-go={"46"}
            title={"Post and hand over"}
            aria-label={"Post and hand over"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#icfiles"} />
            </svg>
            {"Post and hand over"}
          </Button>
        </details>
        <details
          open={[9, 10, 11, 12, 13, 14, 51, 52, 53, 54].includes(screen)}
        >
          <summary>{"Administration"}</summary>
          <Button
            className={screen === 9 ? "nav active" : "nav"}
            data-go={"9"}
            title={"Branch directory"}
            aria-label={"Branch directory"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#icnetwork"} />
            </svg>
            {"Branch directory"}
          </Button>
          <Button
            className={screen === 10 ? "nav active" : "nav"}
            data-go={"10"}
            title={"Brand scope"}
            aria-label={"Brand scope"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#icnetwork"} />
            </svg>
            {"Brand scope"}
          </Button>
          <Button
            className={screen === 11 ? "nav active" : "nav"}
            data-go={"11"}
            title={"Staff directory"}
            aria-label={"Staff directory"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icusers"} />
            </svg>
            {"Staff directory"}
          </Button>
          <Button
            className={screen === 12 ? "nav active" : "nav"}
            data-go={"12"}
            title={"Membership and sessions"}
            aria-label={"Membership and sessions"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icusers"} />
            </svg>
            {"Membership and sessions"}
          </Button>
          <Button
            className={screen === 13 ? "nav active" : "nav"}
            data-go={"13"}
            title={"Role permissions"}
            aria-label={"Role permissions"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#icshield-check"} />
            </svg>
            {"Role permissions"}
          </Button>
          <Button
            className={screen === 14 ? "nav active" : "nav"}
            data-go={"14"}
            title={"Scope and authority"}
            aria-label={"Scope and authority"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#icshield-check"} />
            </svg>
            {"Scope and authority"}
          </Button>
          <Button
            className={screen === 51 ? "nav active" : "nav"}
            data-go={"51"}
            title={"Audit history"}
            aria-label={"Audit history"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#ichistory"} />
            </svg>
            {"Audit history"}
          </Button>
          <Button
            className={screen === 52 ? "nav active" : "nav"}
            data-go={"52"}
            title={"Retention review"}
            aria-label={"Retention review"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#ichistory"} />
            </svg>
            {"Retention review"}
          </Button>
          <Button
            className={screen === 53 ? "nav active" : "nav"}
            data-go={"53"}
            title={"Policy versions"}
            aria-label={"Policy versions"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#icsettings"} />
            </svg>
            {"Policy versions"}
          </Button>
          <Button
            className={screen === 54 ? "nav active" : "nav"}
            data-go={"54"}
            title={"Templates and settings"}
            aria-label={"Templates and settings"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#icsettings"} />
            </svg>
            {"Templates and settings"}
          </Button>
        </details>
        <details open={[2, 3, 4, 5, 6, 7, 8, 48, 55, 56].includes(screen)}>
          <summary>{"Platform"}</summary>
          <Button
            className={screen === 1 ? "nav active" : "nav"}
            data-go={"1"}
            title={"Staff sign-in"}
            aria-label={"Staff sign-in"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#ickey-round"} />
            </svg>
            {"Staff sign-in"}
          </Button>
          <Button
            className={screen === 2 ? "nav active" : "nav"}
            data-go={"2"}
            title={"Select workspace"}
            aria-label={"Select workspace"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#ickey-round"} />
            </svg>
            {"Select workspace"}
          </Button>
          <Button
            className={screen === 3 ? "nav active" : "nav"}
            data-go={"3"}
            title={"Platform health"}
            aria-label={"Platform health"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icactivity"} />
            </svg>
            {"Platform health"}
          </Button>
          <Button
            className={screen === 4 ? "nav active" : "nav"}
            data-go={"4"}
            title={"Worker diagnostics"}
            aria-label={"Worker diagnostics"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icactivity"} />
            </svg>
            {"Worker diagnostics"}
          </Button>
          <Button
            className={screen === 5 ? "nav active" : "nav"}
            data-go={"5"}
            title={"Dealership directory"}
            aria-label={"Dealership directory"}
          >
            <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
              <use href={"#icbuilding-2"} />
            </svg>
            {"Dealership directory"}
          </Button>
          <Button
            className={screen === 6 ? "nav active" : "nav"}
            data-go={"6"}
            title={"Tenant profile"}
            aria-label={"Tenant profile"}
          >
            <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
              <use href={"#icbuilding-2"} />
            </svg>
            {"Tenant profile"}
          </Button>
          <Button
            className={screen === 7 ? "nav active" : "nav"}
            data-go={"7"}
            title={"Subscription and usage"}
            aria-label={"Subscription and usage"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#iccredit-card"} />
            </svg>
            {"Subscription and usage"}
          </Button>
          <Button
            className={screen === 8 ? "nav active" : "nav"}
            data-go={"8"}
            title={"Billing reconciliation"}
            aria-label={"Billing reconciliation"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#iccredit-card"} />
            </svg>
            {"Billing reconciliation"}
          </Button>
          <Button
            className={screen === 48 ? "nav active" : "nav"}
            data-go={"48"}
            title={"Incident review"}
            aria-label={"Incident review"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icbell"} />
            </svg>
            {"Incident review"}
          </Button>
          <Button
            className={screen === 55 ? "nav active" : "nav"}
            data-go={"55"}
            title={"Controlled imports"}
            aria-label={"Controlled imports"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icupload"} />
            </svg>
            {"Controlled imports"}
          </Button>
          <Button
            className={screen === 56 ? "nav active" : "nav"}
            data-go={"56"}
            title={"Reconciliation results"}
            aria-label={"Reconciliation results"}
          >
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icupload"} />
            </svg>
            {"Reconciliation results"}
          </Button>
        </details>
      </aside>
    </>
  );
}
