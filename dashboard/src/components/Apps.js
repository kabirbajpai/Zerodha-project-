import React, { useState, useEffect, useContext } from "react";
import api from "../api";
import GeneralContext from "./GeneralContext";
import { DoughnutChart } from "./DoughnoutChart";

const Apps = () => {
  const { refreshAll, showToast } = useContext(GeneralContext);
  const [activeApp, setActiveApp] = useState("coin"); // coin | ipo | console | ecosystem

  // Coin state
  const [coinData, setCoinData] = useState({ catalog: [], investments: [] });
  const [investModal, setInvestModal] = useState(null);
  const [investAmount, setInvestAmount] = useState("5000");
  const [investType, setInvestType] = useState("LUMPSUM");

  // IPO state
  const [ipoData, setIpoData] = useState({ catalog: [], applications: [] });
  const [ipoModal, setIpoModal] = useState(null);
  const [ipoLots, setIpoLots] = useState(1);
  const [ipoUpi, setIpoUpi] = useState("rahul@okaxis");

  // Console state
  const [consoleReport, setConsoleReport] = useState(null);

  const loadEcosystem = async () => {
    try {
      const [cRes, iRes, conRes] = await Promise.all([
        api.get("/api/coin/funds"),
        api.get("/api/ipos"),
        api.get("/api/console/pnl"),
      ]);
      setCoinData(cRes.data);
      setIpoData(iRes.data);
      setConsoleReport(conRes.data);
    } catch {}
  };

  useEffect(() => {
    loadEcosystem();
  }, [activeApp]);

  const handleCoinInvest = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/api/coin/invest", {
        fundId: investModal.id,
        amount: Number(investAmount),
        type: investType,
      });
      setCoinData(res.data);
      setInvestModal(null);
      await refreshAll();
      showToast(`Invested ₹${Number(investAmount).toLocaleString("en-IN")} in ${investModal.name}`);
    } catch (err) {
      showToast(err.response?.data?.error || "Investment failed", "error");
    }
  };

  const handleIpoApply = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/api/ipos/apply", {
        ipoId: ipoModal.id,
        lots: Number(ipoLots),
        upiId: ipoUpi,
      });
      setIpoData(res.data);
      setIpoModal(null);
      await refreshAll();
      showToast(`IPO application submitted for ${ipoModal.symbol}`);
    } catch (err) {
      showToast(err.response?.data?.error || "IPO application failed", "error");
    }
  };

  const sectorChartData = consoleReport?.sectorAllocation
    ? {
        labels: consoleReport.sectorAllocation.map((s) => s.sector),
        datasets: [
          {
            label: "Value (₹)",
            data: consoleReport.sectorAllocation.map((s) => s.value),
            backgroundColor: [
              "rgba(56, 126, 209, 0.7)",
              "rgba(76, 175, 80, 0.7)",
              "rgba(255, 87, 34, 0.7)",
              "rgba(255, 193, 7, 0.7)",
              "rgba(156, 39, 176, 0.7)",
              "rgba(0, 188, 212, 0.7)",
            ],
            borderWidth: 1,
          },
        ],
      }
    : null;

  return (
    <div>
      <div className="kite-subtabs">
        {[
          { id: "coin", label: "Coin (Mutual Funds)" },
          { id: "ipo", label: "IPOs" },
          { id: "console", label: "Console (P&L & Reports)" },
          { id: "ecosystem", label: "Zerodha Ecosystem" },
        ].map((t) => (
          <button
            key={t.id}
            className={`kite-subtab ${activeApp === t.id ? "active" : ""}`}
            onClick={() => setActiveApp(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeApp === "coin" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
            <div>
              <h3 className="title" style={{ margin: 0 }}>Coin — Direct Mutual Funds (₹0 Commission)</h3>
              <p style={{ fontSize: "0.8rem", color: "#888", margin: "4px 0 0" }}>
                Save up to 1.5% annually with direct mutual funds stored in demat form.
              </p>
            </div>
          </div>

          {coinData.investments.length > 0 && (
            <div style={{ marginBottom: "24px" }}>
              <h6 style={{ fontWeight: 600, marginBottom: "10px" }}>Your Mutual Fund Portfolio ({coinData.investments.length})</h6>
              <div className="order-table">
                <table>
                  <thead>
                    <tr>
                      <th>Fund Name</th>
                      <th>Type</th>
                      <th>Units</th>
                      <th>Invested</th>
                      <th>Cur. Value</th>
                      <th>P&amp;L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coinData.investments.map((inv) => (
                      <tr key={inv.id}>
                        <td><strong>{inv.fundName}</strong></td>
                        <td>{inv.type}</td>
                        <td>{inv.units}</td>
                        <td>₹{Number(inv.investedAmount).toLocaleString("en-IN")}</td>
                        <td>₹{Number(inv.currentValue).toLocaleString("en-IN")}</td>
                        <td className={inv.pnl >= 0 ? "profit" : "loss"}>
                          {inv.pnl >= 0 ? "+" : ""}₹{inv.pnl.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <h6 style={{ fontWeight: 600, marginBottom: "12px" }}>Explore Direct Mutual Funds</h6>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "14px" }}>
            {coinData.catalog.map((fund) => (
              <div key={fund.id} style={{ border: "1px solid #e2e2e2", borderRadius: "6px", padding: "14px" }}>
                <div style={{ fontWeight: 600, fontSize: "0.92rem" }}>{fund.name}</div>
                <div style={{ fontSize: "0.75rem", color: "#888", marginBottom: "10px" }}>
                  {fund.category} • Expense: {fund.expenseRatio}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "12px" }}>
                  <div>
                    <div style={{ color: "#888" }}>NAV</div>
                    <strong>₹{fund.nav}</strong>
                  </div>
                  <div>
                    <div style={{ color: "#888" }}>1Y CAGR</div>
                    <strong className="up">+{fund.cagr1Y}%</strong>
                  </div>
                  <div>
                    <div style={{ color: "#888" }}>3Y CAGR</div>
                    <strong className="up">+{fund.cagr3Y}%</strong>
                  </div>
                  <div>
                    <div style={{ color: "#888" }}>5Y CAGR</div>
                    <strong className="up">+{fund.cagr5Y}%</strong>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    className="mini-btn blue"
                    style={{ flex: 1, padding: "6px" }}
                    onClick={() => {
                      setInvestModal(fund);
                      setInvestType("LUMPSUM");
                      setInvestAmount(String(fund.minLumpsum));
                    }}
                  >
                    Buy Lumpsum
                  </button>
                  <button
                    className="mini-btn green"
                    style={{ flex: 1, padding: "6px" }}
                    onClick={() => {
                      setInvestModal(fund);
                      setInvestType("SIP");
                      setInvestAmount(String(fund.minSip));
                    }}
                  >
                    Start SIP
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeApp === "ipo" && (
        <div>
          <h3 className="title">IPO Bidding (UPI ASBA)</h3>
          <div style={{ display: "grid", gap: "14px", marginBottom: "24px" }}>
            {ipoData.catalog.map((ipo) => (
              <div
                key={ipo.id}
                style={{
                  border: "1px solid #e2e2e2",
                  borderRadius: "6px",
                  padding: "16px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <strong style={{ fontSize: "1rem" }}>{ipo.company}</strong>
                    <span
                      style={{
                        fontSize: "0.7rem",
                        padding: "2px 8px",
                        borderRadius: "10px",
                        fontWeight: 600,
                        background: ipo.status === "OPEN" ? "#e8f5e9" : "#fff3e0",
                        color: ipo.status === "OPEN" ? "#2e7d32" : "#ef6c00",
                      }}
                    >
                      {ipo.status}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#777", marginTop: "4px" }}>
                    Price Band: <strong>{ipo.priceRange}</strong> • Lot Size: <strong>{ipo.lotSize}</strong> • Min: <strong>₹{ipo.minInvestment.toLocaleString("en-IN")}</strong> • Sub: <strong>{ipo.subscription}</strong> • GMP: <span className="up">{ipo.gmp}</span>
                  </div>
                </div>
                <button
                  className="mini-btn blue"
                  disabled={ipo.status !== "OPEN"}
                  style={{ padding: "8px 18px", opacity: ipo.status === "OPEN" ? 1 : 0.5 }}
                  onClick={() => {
                    setIpoModal(ipo);
                    setIpoLots(1);
                  }}
                >
                  {ipo.status === "OPEN" ? "Apply" : `Closes ${ipo.closeDate}`}
                </button>
              </div>
            ))}
          </div>

          {ipoData.applications.length > 0 && (
            <>
              <h6 style={{ fontWeight: 600 }}>Your IPO Applications</h6>
              <div className="order-table">
                <table>
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Lots / Qty</th>
                      <th>Bid Price</th>
                      <th>Amount Blocked</th>
                      <th>UPI ID</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ipoData.applications.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.company}</strong></td>
                        <td>{a.lots} lot ({a.qty} sh)</td>
                        <td>₹{a.bidPrice}</td>
                        <td>₹{a.amount.toLocaleString("en-IN")}</td>
                        <td>{a.upiId}</td>
                        <td style={{ color: "#2e7d32", fontWeight: 600 }}>{a.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {activeApp === "console" && consoleReport && (
        <div>
          <h3 className="title">Console — P&amp;L, Tax &amp; Portfolio Analytics</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "12px", marginBottom: "24px" }}>
            <div className="console-stat-card">
              <div className="stat-label">Realized P&amp;L</div>
              <div className={`stat-val ${consoleReport.summary.realizedPnL >= 0 ? "up" : "down"}`}>
                ₹{consoleReport.summary.realizedPnL.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="console-stat-card">
              <div className="stat-label">Unrealized P&amp;L</div>
              <div className={`stat-val ${consoleReport.summary.unrealizedPnL >= 0 ? "up" : "down"}`}>
                ₹{consoleReport.summary.unrealizedPnL.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="console-stat-card">
              <div className="stat-label">Charges &amp; Taxes</div>
              <div className="stat-val">₹{consoleReport.summary.totalCharges.toFixed(2)}</div>
            </div>
            <div className="console-stat-card">
              <div className="stat-label">Net P&amp;L</div>
              <div className={`stat-val ${consoleReport.summary.netPnL >= 0 ? "up" : "down"}`}>
                ₹{consoleReport.summary.netPnL.toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "20px", alignItems: "start" }}>
            <div style={{ border: "1px solid #eee", borderRadius: "6px", padding: "16px" }}>
              <h6 style={{ fontWeight: 600, marginBottom: "12px" }}>Sector Allocation</h6>
              {sectorChartData && consoleReport.sectorAllocation.length > 0 ? (
                <DoughnutChart data={sectorChartData} />
              ) : (
                <p style={{ fontSize: "0.82rem", color: "#888" }}>No holdings to analyze yet.</p>
              )}
            </div>

            <div style={{ border: "1px solid #eee", borderRadius: "6px", padding: "16px" }}>
              <h6 style={{ fontWeight: 600, marginBottom: "12px" }}>
                Tradebook ({consoleReport.tradebook.length} Executed Trades)
              </h6>
              <div className="order-table">
                <table>
                  <thead>
                    <tr>
                      <th>Symbol</th>
                      <th>Side</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Charges</th>
                    </tr>
                  </thead>
                  <tbody>
                    {consoleReport.tradebook.slice(0, 10).map((t) => (
                      <tr key={t._id}>
                        <td><strong>{t.name}</strong></td>
                        <td>
                          <span className={`badge-mode ${t.mode === "BUY" ? "buy-badge" : "sell-badge"}`}>{t.mode}</span>
                        </td>
                        <td>{t.qty}</td>
                        <td>₹{Number(t.price).toFixed(2)}</td>
                        <td>₹{Number(t.charges || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeApp === "ecosystem" && (
        <div>
          <h3 className="title">Zerodha Partner Apps &amp; Tools</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "16px" }}>
            {[
              { name: "Varsity", desc: "Free stock market lessons, modules & certification.", url: "https://zerodha.com/varsity/", tag: "Education" },
              { name: "Sensibull", desc: "Options trading platform, strategy builder & OI charts.", url: "https://sensibull.com", tag: "Options" },
              { name: "Streak", desc: "Algo trading without coding. Backtest & deploy.", url: "https://streak.tech", tag: "Algos" },
              { name: "smallcase", desc: "Thematic baskets of stocks & ETFs.", url: "https://smallcase.com", tag: "Thematic" },
              { name: "Tijori Finance", desc: "Fundamental stock research & corporate filings.", url: "https://tijorifinance.com", tag: "Research" },
              { name: "Kite Connect API", desc: "Build your own trading apps & automated bots.", url: "https://kite.trade", tag: "Developers" },
            ].map((app) => (
              <div key={app.name} style={{ border: "1px solid #e2e2e2", borderRadius: "6px", padding: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <strong>{app.name}</strong>
                  <span style={{ fontSize: "0.68rem", padding: "2px 6px", background: "#eef5ff", color: "#387ed1", borderRadius: "4px" }}>
                    {app.tag}
                  </span>
                </div>
                <p style={{ fontSize: "0.8rem", color: "#777", marginBottom: "12px" }}>{app.desc}</p>
                <a href={app.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.8rem", color: "#387ed1", textDecoration: "none" }}>
                  Launch {app.name} &rarr;
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {investModal && (
        <div className="kite-modal-backdrop" onClick={() => setInvestModal(null)}>
          <div className="kite-modal" style={{ maxWidth: "400px" }} onClick={(e) => e.stopPropagation()}>
            <div className="kite-modal-header">
              <h5 style={{ margin: 0 }}>{investType === "SIP" ? "Start SIP" : "Buy"} — {investModal.name}</h5>
              <button className="kite-close-btn" onClick={() => setInvestModal(null)}>&times;</button>
            </div>
            <form onSubmit={handleCoinInvest} className="kite-modal-body">
              <div style={{ fontSize: "0.8rem", color: "#666", marginBottom: "12px" }}>
                NAV: ₹{investModal.nav} • Min Amount: ₹{investType === "SIP" ? investModal.minSip : investModal.minLumpsum}
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Amount (₹)</label>
                <input
                  type="number"
                  min={investType === "SIP" ? investModal.minSip : investModal.minLumpsum}
                  className="form-control"
                  value={investAmount}
                  onChange={(e) => setInvestAmount(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-100">
                Confirm {investType} Order
              </button>
            </form>
          </div>
        </div>
      )}

      {ipoModal && (
        <div className="kite-modal-backdrop" onClick={() => setIpoModal(null)}>
          <div className="kite-modal" style={{ maxWidth: "400px" }} onClick={(e) => e.stopPropagation()}>
            <div className="kite-modal-header">
              <h5 style={{ margin: 0 }}>Apply for {ipoModal.company}</h5>
              <button className="kite-close-btn" onClick={() => setIpoModal(null)}>&times;</button>
            </div>
            <form onSubmit={handleIpoApply} className="kite-modal-body">
              <div className="mb-3">
                <label className="form-label small fw-semibold">Number of Lots (1 lot = {ipoModal.lotSize} shares @ ₹{ipoModal.issuePrice})</label>
                <input
                  type="number"
                  min="1"
                  max="13"
                  className="form-control"
                  value={ipoLots}
                  onChange={(e) => setIpoLots(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">UPI ID for ASBA Mandate</label>
                <input
                  type="text"
                  className="form-control"
                  value={ipoUpi}
                  onChange={(e) => setIpoUpi(e.target.value)}
                  placeholder="yourname@okaxis"
                  required
                />
              </div>
              <div style={{ fontSize: "0.82rem", marginBottom: "12px", fontWeight: 600 }}>
                Total Mandate Amount: ₹{(ipoModal.issuePrice * ipoModal.lotSize * Number(ipoLots || 1)).toLocaleString("en-IN")}
              </div>
              <button type="submit" className="btn btn-primary w-100">
                Submit IPO Bid
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Apps;
