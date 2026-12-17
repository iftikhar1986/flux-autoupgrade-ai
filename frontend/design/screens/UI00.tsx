import { Button } from "@/components/ui/button";
export default function UI00() {
  return (
    <>
      <main className={"home"}>
        <div className={"row between"}>
          <h1>{"Welcome back, Iftikhar"}</h1>
          <Button
            className={"link"}
            data-go={"15"}
            title={"Branch overview"}
            aria-label={"Branch overview"}
          >
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#iclayout-dashboard"} />
            </svg>
            {"Branch overview"}
          </Button>
        </div>
        <p className={"muted"}>
          {"Q Auto   /   Doha showroom   /   Škoda   •   Demo workspace"}
        </p>
        <div className={"grid"}>
          <Button className={"card quick"} data-go={"24"}>
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#icclipboard-plus"} />
            </svg>
            <h3>{"New trade-in"}</h3>
            <span>{"Register a vehicle and check eligibility."}</span>
          </Button>
          <Button className={"card quick"} data-go={"25"}>
            <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
              <use href={"#iccamera"} />
            </svg>
            <h3>{"Inspect a vehicle"}</h3>
            <span>{"Capture photos and review findings."}</span>
          </Button>
          <Button className={"card quick"} data-go={"30"}>
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#iccalculator"} />
            </svg>
            <h3>{"Calculate value"}</h3>
            <span>{"Review market prices and adjustments."}</span>
          </Button>
          <Button className={"card quick"} data-go={"39"}>
            <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
              <use href={"#icfile-text"} />
            </svg>
            <h3>{"Prepare an offer"}</h3>
            <span>{"Compare the English and Arabic copies."}</span>
          </Button>
        </div>
        <div className={"two"}>
          <div className={"card"}>
            <h3>
              <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
                <use href={"#icbell"} />
              </svg>
              {"   Action required"}
            </h3>
            <div className={"tint row between"}>
              <div>
                {"Approvals due"}
                <div className={"num"}>{"2"}</div>
              </div>
              <div>
                {"Photo retakes"}
                <div className={"num"}>{"1"}</div>
              </div>
              <div>
                {"Expiring holds"}
                <div className={"num"}>{"1"}</div>
              </div>
            </div>
            <Button
              className={"flat"}
              data-go={"31"}
              title={"Review approvals"}
              aria-label={"Review approvals"}
            >
              {"Review approvals"}
            </Button>
            <Button
              className={"flat"}
              data-go={"47"}
              title={"Open inbox"}
              aria-label={"Open inbox"}
            >
              {"Open inbox"}
            </Button>
          </div>
          <div className={"card"}>
            <div className={"row between"}>
              <h3>
                <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
                  <use href={"#icchart-column"} />
                </svg>
                {"   Branch performance"}
              </h3>
              <small>{"December 2026"}</small>
            </div>
            <div className={"tint row between"}>
              <div>
                {"Eligible cases"}
                <div className={"num"}>{"40"}</div>
              </div>
              <div>
                {"Delivered"}
                <div className={"num"}>{"7"}</div>
              </div>
              <div>
                {"Conversion"}
                <div className={"num ok"}>{"17.5%"}</div>
              </div>
            </div>
            <Button
              className={"flat"}
              data-go={"15"}
              title={"View dashboard"}
              aria-label={"View dashboard"}
            >
              {"View dashboard"}
            </Button>
          </div>
        </div>
        <div className={"card"}>
          <div className={"row between"}>
            <h2>{"Trade-in cases"}</h2>
            <Button
              className={"link"}
              data-go={"23"}
              title={"View all cases →"}
              aria-label={"View all cases →"}
            >
              {"View all cases →"}
            </Button>
          </div>
          <div className={"tabs"}>
            <Button className={"on"} data-go={"recent"}>
              {"Recently viewed"}
            </Button>
            <Button data-go={"due"}>{"Awaiting approval"}</Button>
          </div>
          <div className={"wrap"}>
            <table>
              <thead>
                <tr>
                  <th>
                    <Button
                      className={"link"}
                      style={{ color: "#222" }}
                      data-sort="0"
                    >
                      {"Case ID ↕"}
                    </Button>
                  </th>
                  <th>
                    <Button
                      className={"link"}
                      style={{ color: "#222" }}
                      data-sort="1"
                    >
                      {"Vehicle ↕"}
                    </Button>
                  </th>
                  <th>
                    <Button
                      className={"link"}
                      style={{ color: "#222" }}
                      data-sort="2"
                    >
                      {"Year ↕"}
                    </Button>
                  </th>
                  <th>
                    <Button
                      className={"link"}
                      style={{ color: "#222" }}
                      data-sort="3"
                    >
                      {"Stage ↕"}
                    </Button>
                  </th>
                  <th>
                    <Button
                      className={"link"}
                      style={{ color: "#222" }}
                      data-sort="4"
                    >
                      {"Customer ↕"}
                    </Button>
                  </th>
                  <th>
                    <Button
                      className={"link"}
                      style={{ color: "#222" }}
                      data-sort="5"
                    >
                      {"Consultant ↕"}
                    </Button>
                  </th>
                  <th>
                    <Button
                      className={"link"}
                      style={{ color: "#222" }}
                      data-sort="6"
                    >
                      {"Branch ↕"}
                    </Button>
                  </th>
                  <th>
                    <Button
                      className={"link"}
                      style={{ color: "#222" }}
                      data-sort="7"
                    >
                      {"Updated ↕"}
                    </Button>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <Button
                      className={"link"}
                      data-go={"25"}
                      title={"TR-1042"}
                      aria-label={"TR-1042"}
                    >
                      <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
                        <use href={"#iccar"} />
                      </svg>
                      {"TR-1042"}
                    </Button>
                  </td>
                  <td>{"Kodiaq"}</td>
                  <td>{"2022"}</td>
                  <td>{"Inspection"}</td>
                  <td>{"A. Hassan"}</td>
                  <td>{"S. Ahmed"}</td>
                  <td>{"Doha"}</td>
                  <td>{"2 min ago"}</td>
                </tr>
                <tr>
                  <td>
                    <Button
                      className={"link"}
                      data-go={"31"}
                      title={"TR-1041"}
                      aria-label={"TR-1041"}
                    >
                      <svg style={{ color: "#bf6414" }} viewBox={"0 0 24 24"}>
                        <use href={"#iccar"} />
                      </svg>
                      {"TR-1041"}
                    </Button>
                  </td>
                  <td>{"Karoq"}</td>
                  <td>{"2023"}</td>
                  <td>
                    <span className={"warn"}>{"● "}</span>
                    {"Approval due"}
                  </td>
                  <td>{"N. Ali"}</td>
                  <td>{"L. Noor"}</td>
                  <td>{"Doha"}</td>
                  <td>{"12 min ago"}</td>
                </tr>
                <tr>
                  <td>
                    <Button
                      className={"link"}
                      data-go={"24"}
                      title={"TR-1040"}
                      aria-label={"TR-1040"}
                    >
                      <svg style={{ color: "#0078d4" }} viewBox={"0 0 24 24"}>
                        <use href={"#iccar"} />
                      </svg>
                      {"TR-1040"}
                    </Button>
                  </td>
                  <td>{"Kushaq"}</td>
                  <td>{"2024"}</td>
                  <td>{"Draft"}</td>
                  <td>{"F. Salem"}</td>
                  <td>{"K. Sami"}</td>
                  <td>{"Doha"}</td>
                  <td>{"35 min ago"}</td>
                </tr>
                <tr>
                  <td>
                    <Button
                      className={"link"}
                      data-go={"41"}
                      title={"TR-1039"}
                      aria-label={"TR-1039"}
                    >
                      <svg style={{ color: "#008575" }} viewBox={"0 0 24 24"}>
                        <use href={"#iccar"} />
                      </svg>
                      {"TR-1039"}
                    </Button>
                  </td>
                  <td>{"Octavia"}</td>
                  <td>{"2025"}</td>
                  <td>
                    <span className={"ok"}>{"● "}</span>
                    {"Accepted"}
                  </td>
                  <td>{"R. Omar"}</td>
                  <td>{"S. Ahmed"}</td>
                  <td>{"Doha"}</td>
                  <td>{"1 hour ago"}</td>
                </tr>
                <tr>
                  <td>
                    <Button
                      className={"link"}
                      data-go={"30"}
                      title={"TR-1038"}
                      aria-label={"TR-1038"}
                    >
                      <svg style={{ color: "#6652a3" }} viewBox={"0 0 24 24"}>
                        <use href={"#iccar"} />
                      </svg>
                      {"TR-1038"}
                    </Button>
                  </td>
                  <td>{"Scala"}</td>
                  <td>{"2022"}</td>
                  <td>{"Valuation"}</td>
                  <td>{"M. Karim"}</td>
                  <td>{"L. Noor"}</td>
                  <td>{"Doha"}</td>
                  <td>{"2 hours ago"}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  );
}
