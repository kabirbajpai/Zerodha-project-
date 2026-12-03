import React, { useState } from "react";

function computeCharges({ segment, buyPrice, sellPrice, qty }) {
  const b = Number(buyPrice) || 0;
  const s = Number(sellPrice) || 0;
  const q = Math.max(0, Number(qty) || 0);
  const buyVal = b * q;
  const sellVal = s * q;
  const turnover = buyVal + sellVal;

  let brokerage = 0;
  let stt = 0;
  let exchangeTxn = 0;
  let stampDuty = 0;

  if (segment === "DELIVERY") {
    brokerage = 0;
    stt = turnover * 0.001;
    exchangeTxn = turnover * 0.0000322;
    stampDuty = buyVal * 0.00015;
  } else if (segment === "INTRADAY") {
    brokerage = Math.min(20, buyVal * 0.0003) + Math.min(20, sellVal * 0.0003);
    stt = sellVal * 0.00025;
    exchangeTxn = turnover * 0.0000322;
    stampDuty = buyVal * 0.00003;
  } else if (segment === "FUTURES") {
    brokerage = Math.min(20, buyVal * 0.0003) + Math.min(20, sellVal * 0.0003);
    stt = sellVal * 0.0002;
    exchangeTxn = turnover * 0.0000188;
    stampDuty = buyVal * 0.00002;
  } else if (segment === "OPTIONS") {
    brokerage = 40; // ₹20 buy + ₹20 sell
    stt = sellVal * 0.001;
    exchangeTxn = turnover * 0.0003503;
    stampDuty = buyVal * 0.00003;
  }

  const sebiCharges = turnover * 0.000001;
  const gst = 0.18 * (brokerage + sebiCharges + exchangeTxn);
  const totalTaxAndCharges = brokerage + stt + exchangeTxn + sebiCharges + stampDuty + gst;
  const grossPnL = sellVal - buyVal;
  const netPnL = grossPnL - totalTaxAndCharges;
  const breakeven = q > 0 ? totalTaxAndCharges / q : 0;

  return {
    turnover,
    brokerage,
    stt,
    exchangeTxn,
    sebiCharges,
    stampDuty,
    gst,
    totalTaxAndCharges,
    grossPnL,
    netPnL,
    breakeven,
  };
}

function Brokerage() {
  const [segment, setSegment] = useState("DELIVERY");
  const [buyPrice, setBuyPrice] = useState(1000);
  const [sellPrice, setSellPrice] = useState(1100);
  const [qty, setQty] = useState(100);

  const calc = computeCharges({ segment, buyPrice, sellPrice, qty });

  return (
    <div className="container">
      <div className="row p-4 mt-4 border-top">
        <div className="col-12 mb-4">
          <h2 className="fs-3 fw-semibold text-center mb-2">Zerodha Brokerage Calculator</h2>
          <p className="text-muted text-center small">
            Calculate exact brokerage, STT, exchange transaction charges, GST, SEBI fees, and net P&amp;L.
          </p>
        </div>

        <div className="col-lg-10 mx-auto mb-5">
          <div className="card shadow-sm border p-4 rounded-3">
            <div className="d-flex flex-wrap gap-2 mb-4">
              {[
                { id: "DELIVERY", label: "Equity Delivery (₹0)" },
                { id: "INTRADAY", label: "Equity Intraday" },
                { id: "FUTURES", label: "F&O - Futures" },
                { id: "OPTIONS", label: "F&O - Options" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`btn btn-sm ${segment === tab.id ? "btn-primary" : "btn-outline-secondary"}`}
                  style={segment === tab.id ? { backgroundColor: "#387ed1", borderColor: "#387ed1" } : {}}
                  onClick={() => setSegment(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Buy Price (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Sell Price (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  value={sellPrice}
                  onChange={(e) => setSellPrice(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Quantity</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
              </div>
            </div>

            <div className="row g-3 bg-light p-3 rounded">
              <div className="col-md-6">
                <div className="d-flex justify-content-between py-1 small">
                  <span className="text-muted">Turnover</span>
                  <strong>₹{calc.turnover.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
                </div>
                <div className="d-flex justify-content-between py-1 small">
                  <span className="text-muted">Brokerage</span>
                  <strong>₹{calc.brokerage.toFixed(2)}</strong>
                </div>
                <div className="d-flex justify-content-between py-1 small">
                  <span className="text-muted">STT total</span>
                  <strong>₹{calc.stt.toFixed(2)}</strong>
                </div>
                <div className="d-flex justify-content-between py-1 small">
                  <span className="text-muted">Exchange txn charge</span>
                  <strong>₹{calc.exchangeTxn.toFixed(2)}</strong>
                </div>
              </div>
              <div className="col-md-6">
                <div className="d-flex justify-content-between py-1 small">
                  <span className="text-muted">GST (18%)</span>
                  <strong>₹{calc.gst.toFixed(2)}</strong>
                </div>
                <div className="d-flex justify-content-between py-1 small">
                  <span className="text-muted">SEBI + Stamp duty</span>
                  <strong>₹{(calc.sebiCharges + calc.stampDuty).toFixed(2)}</strong>
                </div>
                <div className="d-flex justify-content-between py-1 small border-top pt-2 mt-1">
                  <span className="fw-semibold">Total Tax &amp; Charges</span>
                  <strong className="text-danger">₹{calc.totalTaxAndCharges.toFixed(2)}</strong>
                </div>
                <div className="d-flex justify-content-between py-1">
                  <span className="fw-semibold">Net P&amp;L (Breakeven: ₹{calc.breakeven.toFixed(2)}/sh)</span>
                  <strong className={calc.netPnL >= 0 ? "text-success" : "text-danger"}>
                    {calc.netPnL >= 0 ? "+" : ""}₹{calc.netPnL.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row p-4 mt-2 border-top">
        <div className="col-md-8 p-3">
          <h3 className="fs-5 mb-3">Regulatory &amp; Other Charges</h3>
          <ul style={{ textAlign: "left", lineHeight: "2.2", fontSize: "13px" }} className="text-muted">
            <li>Call &amp; Trade and RMS auto-squareoff: Additional charges of ₹50 + GST per order.</li>
            <li>Digital contract notes will be sent via e-mail at zero cost.</li>
            <li>Physical copies of contract notes shall be charged ₹20 per contract note + courier charges.</li>
            <li>For NRI account (non-PIS), 0.5% or ₹100 per executed order for equity (whichever is lower).</li>
            <li>For NRI account (PIS), 0.5% or ₹200 per executed order for equity (whichever is lower).</li>
            <li>If the account is in debit balance, any order placed will be charged ₹40 per executed order.</li>
          </ul>
        </div>
        <div className="col-md-4 p-3">
          <h3 className="fs-5 mb-3">DP &amp; AMC Charges</h3>
          <ul style={{ textAlign: "left", lineHeight: "2.2", fontSize: "13px" }} className="text-muted">
            <li>DP charges on equity sell: ₹13.5 + GST per scrip per day.</li>
            <li>Account Maintenance (AMC): ₹0 for BSDA accounts (holdings &lt; ₹4L).</li>
            <li>Standard AMC: ₹300/year + GST billed quarterly.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Brokerage;
