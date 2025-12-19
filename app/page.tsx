"use client";

import { useState } from "react";

interface Property {
  id: number;
  purchaseYear: number;
  purchasePrice: number;
  initialRent: number;
  loanAmount: number;
  standardEMI: number;
  monthlyPrepayment: number;
  totalPayment: number;
  loanEndYear: number;
}

interface Purchase {
  count: number;
  oneTimeCost: number;
  details: string;
}

interface TimelineEntry {
  year: number;
  propsOwned: number;
  loansActive: number;
  rent: number;
  standardEMI: number;
  prepayment: number;
  maintenance: number;
  totalOutflow: number;
  netMonthly: number;
  oneTimeCosts: number;
  purchases: Purchase[];
}

export default function Home() {
  const [simDuration, setSimDuration] = useState(25);
  const [buyingYears, setBuyingYears] = useState("0, 1, 2, 3, 4");
  const [bankTenure, setBankTenure] = useState(20);
  const [targetPayoff, setTargetPayoff] = useState(10);
  const [interestRate, setInterestRate] = useState(8.75);
  const [downPaymentPerc, setDownPaymentPerc] = useState(20);
  const [basePrice, setBasePrice] = useState(2500000);
  const [baseRent, setBaseRent] = useState(16000);
  const [priceInc, setPriceInc] = useState(7);
  const [rentInc, setRentInc] = useState(5);
  const [regFeePerc, setRegFeePerc] = useState(7);
  const [brokerageMonths, setBrokerageMonths] = useState(1);
  const [furnishingCost, setFurnishingCost] = useState(100000);
  const [maintenance, setMaintenance] = useState(2000);
  const [results, setResults] = useState<TimelineEntry[] | null>(null);
  const [breakevenYear, setBreakevenYear] = useState<number | null>(null);
  const [maxMonthlyOutflow, setMaxMonthlyOutflow] = useState(0);
  const [properties, setProperties] = useState<Property[]>([]);
  const [totalPortfolioValue, setTotalPortfolioValue] = useState(0);

  const formatCurrency = (num: number): string => {
    if (num === 0) return "₹0";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  const formatShort = (num: number): string => {
    if (Math.abs(num) >= 10000000)
      return "₹" + (num / 10000000).toFixed(2) + " Cr";
    if (Math.abs(num) >= 100000) return "₹" + (num / 100000).toFixed(1) + " L";
    return formatCurrency(num);
  };

  const calculatePMT = (rate: number, nper: number, pv: number): number => {
    const r = rate / 1200; // Monthly rate
    const n = nper * 12; // Months
    if (r === 0) return pv / n;
    return (pv * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  };

  const calculate = () => {
    // Parse buying years
    const buyingYearsArray = buyingYears
      .split(",")
      .map((y) => parseInt(y.trim()))
      .filter((n) => !isNaN(n));

    // Setup data structures
    const props: Property[] = [];
    const timeline: TimelineEntry[] = [];
    let breakeven: number | null = null;
    let maxOutflow = 0;

    // Simulation loop
    for (let year = 0; year <= simDuration; year++) {
      // Check for new purchases
      const purchasesThisYear: Purchase[] = [];
      if (buyingYearsArray.includes(year)) {
        // Calculate market price for this year
        const currentMarketPrice = basePrice * Math.pow(1 + priceInc / 100, year);
        const currentMarketRent = baseRent * Math.pow(1 + rentInc / 100, year);

        const downPayment = currentMarketPrice * (downPaymentPerc / 100);
        const loanAmount = currentMarketPrice - downPayment;
        const regFee = currentMarketPrice * (regFeePerc / 100);
        const brokerage = currentMarketRent * brokerageMonths;
        const oneTimeTotal = downPayment + regFee + brokerage + furnishingCost;

        // Calculate TWO payments
        const standardEMI = calculatePMT(interestRate, bankTenure, loanAmount);
        const targetEMI = calculatePMT(interestRate, targetPayoff, loanAmount);

        const totalMonthlyPayment = Math.max(standardEMI, targetEMI);
        const monthlyPrepayment = Math.max(0, totalMonthlyPayment - standardEMI);

        const newProp: Property = {
          id: props.length + 1,
          purchaseYear: year,
          purchasePrice: currentMarketPrice,
          initialRent: currentMarketRent,
          loanAmount: loanAmount,
          standardEMI: standardEMI,
          monthlyPrepayment: monthlyPrepayment,
          totalPayment: totalMonthlyPayment,
          loanEndYear: year + targetPayoff,
        };

        props.push(newProp);
        purchasesThisYear.push({
          count: 1,
          oneTimeCost: oneTimeTotal,
          details: `Down: ${formatShort(downPayment)} | Reg: ${formatShort(regFee)} | Misc: ${formatShort(brokerage + furnishingCost)}`,
        });
      }

      // Monthly cashflow calculation
      let totalRent = 0;
      let totalStandardEMI = 0;
      let totalPrepayment = 0;
      let totalMaintenance = 0;
      let activePropertiesCount = 0;
      let activeLoansCount = 0;

      props.forEach((prop) => {
        if (year >= prop.purchaseYear) {
          activePropertiesCount++;

          // Rent
          const yearsOwned = year - prop.purchaseYear;
          const currentRent = prop.initialRent * Math.pow(1 + rentInc / 100, yearsOwned);
          totalRent += currentRent;
          totalMaintenance += maintenance;

          // Is loan active?
          if (year < prop.loanEndYear) {
            totalStandardEMI += prop.standardEMI;
            totalPrepayment += prop.monthlyPrepayment;
            activeLoansCount++;
          }
        }
      });

      const totalOutflow = totalStandardEMI + totalPrepayment + totalMaintenance;
      const netMonthly = totalRent - totalOutflow;

      if (netMonthly < maxOutflow) {
        maxOutflow = netMonthly;
      }

      if (breakeven === null && netMonthly > 0 && activePropertiesCount > 0) {
        breakeven = year;
      }

      const totalOneTime = purchasesThisYear.reduce(
        (sum, p) => sum + p.oneTimeCost,
        0
      );

      timeline.push({
        year: year,
        propsOwned: activePropertiesCount,
        loansActive: activeLoansCount,
        rent: totalRent,
        standardEMI: totalStandardEMI,
        prepayment: totalPrepayment,
        maintenance: totalMaintenance,
        totalOutflow: totalOutflow,
        netMonthly: netMonthly,
        oneTimeCosts: totalOneTime,
        purchases: purchasesThisYear,
      });
    }

    // Calculate portfolio value
    let portfolioValue = 0;
    props.forEach((p) => {
      const value =
        p.purchasePrice * Math.pow(1 + priceInc / 100, simDuration - p.purchaseYear);
      portfolioValue += value;
    });

    setProperties(props);
    setResults(timeline);
    setBreakevenYear(breakeven);
    setMaxMonthlyOutflow(maxOutflow);
    setTotalPortfolioValue(portfolioValue);
  };

  return (
    <div className="min-h-screen pb-20 bg-gray-50">
      {/* Header */}
      <header className="p-4 border-b-2 border-black bg-white sticky top-0 z-20 shadow-sm">
        <h1 className="text-xl font-bold tracking-tighter uppercase">
          RE Wealth Planner
        </h1>
        <p className="text-xs text-gray-600">Detailed Inflow/Outflow Calculator</p>
      </header>

      <div className="max-w-md mx-auto p-4">
        {/* Input Section */}
        <details open>
          <summary>Timeline & Goals</summary>
          <div className="content space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="input-group">
                <label>Total Duration (Yrs)</label>
                <input
                  type="number"
                  value={simDuration}
                  onChange={(e) => setSimDuration(parseInt(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
              <div className="input-group">
                <label>Buying Years</label>
                <input
                  type="text"
                  value={buyingYears}
                  onChange={(e) => setBuyingYears(e.target.value)}
                  className="input-field"
                  placeholder="0, 1, 2..."
                />
              </div>
            </div>
          </div>
        </details>

        <details>
          <summary>Loan Strategy</summary>
          <div className="content space-y-4">
            <div className="p-2 bg-gray-100 border border-gray-300 text-xs mb-2">
              <b>Strategy:</b> You take a loan for the <i>Bank Tenure</i> (lower
              committed EMI) but pay extra to close it in <i>Target Years</i>.
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="input-group">
                <label>Bank Tenure (Yrs)</label>
                <input
                  type="number"
                  value={bankTenure}
                  onChange={(e) => setBankTenure(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
              <div className="input-group">
                <label>Target Payoff (Yrs)</label>
                <input
                  type="number"
                  value={targetPayoff}
                  onChange={(e) => setTargetPayoff(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="input-group">
                <label>Interest Rate %</label>
                <input
                  type="number"
                  value={interestRate}
                  onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
              <div className="input-group">
                <label>Down Payment %</label>
                <input
                  type="number"
                  value={downPaymentPerc}
                  onChange={(e) => setDownPaymentPerc(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
            </div>
          </div>
        </details>

        <details>
          <summary>Property Economics</summary>
          <div className="content space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="input-group">
                <label>Base Price (₹)</label>
                <input
                  type="number"
                  value={basePrice}
                  onChange={(e) => setBasePrice(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
              <div className="input-group">
                <label>Base Rent (₹)</label>
                <input
                  type="number"
                  value={baseRent}
                  onChange={(e) => setBaseRent(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="input-group">
                <label>Price Growth %</label>
                <input
                  type="number"
                  value={priceInc}
                  onChange={(e) => setPriceInc(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
              <div className="input-group">
                <label>Rent Growth %</label>
                <input
                  type="number"
                  value={rentInc}
                  onChange={(e) => setRentInc(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
            </div>
          </div>
        </details>

        <details>
          <summary>One-Time & Misc Costs</summary>
          <div className="content space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="input-group">
                <label>Registration %</label>
                <input
                  type="number"
                  value={regFeePerc}
                  onChange={(e) => setRegFeePerc(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
              <div className="input-group">
                <label>Brokerage (Months)</label>
                <input
                  type="number"
                  value={brokerageMonths}
                  onChange={(e) => setBrokerageMonths(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="input-group">
                <label>Furnishing (₹)</label>
                <input
                  type="number"
                  value={furnishingCost}
                  onChange={(e) => setFurnishingCost(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
              <div className="input-group">
                <label>Maint. / Mo (₹)</label>
                <input
                  type="number"
                  value={maintenance}
                  onChange={(e) => setMaintenance(parseFloat(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
            </div>
          </div>
        </details>

        <button
          onClick={calculate}
          className="btn-calc hover:bg-gray-800 transition-colors"
        >
          Run Calculation
        </button>

        {/* Results Section */}
        {results && (
          <div className="mt-8">
            <div className="mb-6 p-4 border-2 border-black bg-white">
              <h2 className="text-sm font-bold uppercase mb-4 border-b border-gray-300 pb-2">
                Portfolio Summary
              </h2>
              <div className="grid grid-cols-2 gap-y-4 gap-x-2 mono text-sm">
                <div>
                  <div className="text-xs text-gray-500 uppercase">Cash Breakeven</div>
                  <div className="text-xl font-bold">
                    {breakevenYear !== null ? `Year ${breakevenYear}` : "Never"}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase">Peak Mthly Bleed</div>
                  <div className="text-xl font-bold text-red-600">
                    {formatShort(maxMonthlyOutflow)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase">
                    Asset Value (Yr {simDuration})
                  </div>
                  <div className="text-xl font-bold">
                    {formatShort(totalPortfolioValue)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase">
                    Net Income (Yr {simDuration})
                  </div>
                  <div className="text-xl font-bold text-green-700">
                    {formatShort(results[results.length - 1].netMonthly)}
                  </div>
                </div>
              </div>
            </div>

            <h3 className="font-bold uppercase text-lg mb-4 flex items-center">
              <span className="w-2 h-2 bg-black mr-2"></span>
              Yearly Breakdown
            </h3>
            <div className="space-y-4">
              {results.map((data) => {
                const isBreakeven = data.year === breakevenYear;
                const netClass =
                  data.netMonthly >= 0 ? "text-green-700" : "text-red-600";

                // One Time Cost Section
                let oneTimeHtml = null;
                if (data.oneTimeCosts > 0) {
                  oneTimeHtml = (
                    <div className="bg-gray-100 p-3 mt-3 border-l-4 border-gray-400 text-xs">
                      <div className="flex justify-between font-bold mb-1 text-gray-700">
                        <span>🛒 ACQUISITION COSTS (One-time)</span>
                        <span>{formatShort(data.oneTimeCosts)}</span>
                      </div>
                      {data.purchases.map((p, idx) => (
                        <div key={idx} className="text-gray-500 mono ml-2 mt-1">
                          • Property{" "}
                          {properties.length -
                            data.propsOwned +
                            1 +
                            data.purchases.indexOf(p)}
                          <br />
                          {p.details}
                        </div>
                      ))}
                    </div>
                  );
                }

                return (
                  <div key={data.year} className={`result-card ${isBreakeven ? "breakeven" : ""}`}>
                    <div
                      className={`card-header ${isBreakeven ? "breakeven" : ""}`}
                    >
                      <div className="flex flex-col w-full">
                        <div className="flex justify-between items-center w-full">
                          <h4 className="font-bold text-lg mono">
                            YEAR {data.year}
                          </h4>
                          <div className="text-xs font-mono whitespace-nowrap flex-shrink-0">
                            {data.propsOwned} Props | {data.loansActive} Active Loans
                          </div>
                        </div>
                        {isBreakeven && (
                          <div className="w-fit">
                            <span className="breakeven-badge mt-1 inline-block">
                              BREAKEVEN REACHED
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="card-body">
                      {/* Inflow */}
                      <div className="breakdown-row font-bold text-gray-700 mb-2">
                        <span>TOTAL RENT INFLOW</span>
                        <span>{formatCurrency(data.rent)}</span>
                      </div>

                      {/* Outflow Breakdown */}
                      <div className="mb-2">
                        <div className="breakdown-row font-bold text-gray-700">
                          <span>TOTAL OUTFLOW</span>
                          <span>-{formatCurrency(data.totalOutflow)}</span>
                        </div>
                        <div className="breakdown-row breakdown-sub">
                          <span>Bank EMI (Mandatory)</span>
                          <span>{formatCurrency(data.standardEMI)}</span>
                        </div>
                        <div className="breakdown-row breakdown-sub">
                          <span>Extra Prepayment</span>
                          <span className="text-blue-600 font-bold">
                            {formatCurrency(data.prepayment)}
                          </span>
                        </div>
                        <div className="breakdown-row breakdown-sub">
                          <span>Maintenance</span>
                          <span>{formatCurrency(data.maintenance)}</span>
                        </div>
                      </div>

                      {/* Net */}
                      <div
                        className={`net-row ${
                          isBreakeven ? "text-green-700" : netClass
                        }`}
                      >
                        <span>NET MONTHLY FLOW</span>
                        <span>
                          {data.netMonthly > 0 ? "+" : ""}
                          {formatCurrency(data.netMonthly)}
                        </span>
                      </div>

                      {oneTimeHtml}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
