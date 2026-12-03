import React, { useState, useContext } from "react";
import api from "../api";
import GeneralContext from "./GeneralContext";

const Funds = () => {
  const { fundsData, refreshAll, showToast } = useContext(GeneralContext);
  const funds = fundsData?.funds || {};
  const transactions = fundsData?.transactions || [];

  const [modalMode, setModalMode] = useState(null); // "add" | "withdraw" | null
  const [amount, setAmount] = useState("10000");
  const [method, setMethod] = useState("UPI (Instant • Zero Cost)");
  const [loading, setLoading] = useState(false);

  const handleFundSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (modalMode === "add") {
        await api.post("/api/funds/add", { amount: Number(amount), method });
        showToast(`₹${Number(amount).toLocaleString("en-IN")} added successfully!`);
      } else {
        await api.post("/api/funds/withdraw", { amount: Number(amount), bank: "HDFC Bank •••• 4821" });
        showToast(`₹${Number(amount).toLocaleString("en-IN")} withdrawal initiated!`);
      }
      setModalMode(null);
      await refreshAll();
    } catch (err) {
      showToast(err.response?.data?.error || "Transaction failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleActivateCommodity = async () => {
    try {
      await api.post("/api/funds/activate-commodity");
      await refreshAll();
      showToast("Commodity (MCX) segment activated with ₹25,000 margin!");
    } catch (err) {
      showToast("Could not activate commodity segment", "error");
    }
  };

  const fmt = (v) =>
    Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <>
      <div className="funds">
        <p>Instant, zero-cost fund transfers with UPI</p>
        <button
          type="button"
          className="btn btn-green"
          style={{ border: "none", cursor: "pointer" }}
          onClick={() => {
            setAmount("10000");
            setModalMode("add");
          }}
        >
          Add funds
        </button>
        <button
          type="button"
          className="btn btn-blue"
          style={{ border: "none", cursor: "pointer" }}
          onClick={() => {
            setAmount("5000");
            setModalMode("withdraw");
          }}
        >
          Withdraw
        </button>
      </div>

      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="col" style={{ flexBasis: "56%" }}>
          <span>
            <p>Equity</p>
          </span>

          <div className="table">
            <div className="data" style={{ width: "100%" }}>
              <p>Available margin</p>
              <p className="imp colored">₹{fmt(funds.availableCash)}</p>
            </div>
            <div className="data" style={{ width: "100%" }}>
              <p>Used margin</p>
              <p className="imp">₹{fmt(funds.usedMargin)}</p>
            </div>
            <div className="data" style={{ width: "100%" }}>
              <p>Available cash</p>
              <p className="imp">₹{fmt(funds.availableCash)}</p>
            </div>
            <hr />
            <div className="data" style={{ width: "100%" }}>
              <p>Opening Balance</p>
              <p>₹{fmt(funds.openingBalance)}</p>
            </div>
            <div className="data" style={{ width: "100%" }}>
              <p>Payin</p>
              <p>₹{fmt(funds.payin)}</p>
            </div>
            <div className="data" style={{ width: "100%" }}>
              <p>Payout</p>
              <p>₹{fmt(funds.payout)}</p>
            </div>
            <div className="data" style={{ width: "100%" }}>
              <p>SPAN</p>
              <p>0.00</p>
            </div>
            <div className="data" style={{ width: "100%" }}>
              <p>Delivery margin</p>
              <p>0.00</p>
            </div>
            <div className="data" style={{ width: "100%" }}>
              <p>Exposure</p>
              <p>0.00</p>
            </div>
            <hr />
            <div className="data" style={{ width: "100%" }}>
              <p>Total Collateral</p>
              <p>₹{fmt(funds.collateral)}</p>
            </div>
          </div>
        </div>

        <div className="col" style={{ flexBasis: "40%" }}>
          {funds.commodityEnabled ? (
            <>
              <span>
                <p>Commodity (MCX)</p>
              </span>
              <div className="table">
                <div className="data" style={{ width: "100%" }}>
                  <p>Available margin</p>
                  <p className="imp colored">₹{fmt(funds.commodityBalance)}</p>
                </div>
                <div className="data" style={{ width: "100%" }}>
                  <p>Segment Status</p>
                  <p style={{ color: "#2e7d32", fontWeight: 600 }}>ACTIVE</p>
                </div>
              </div>
            </>
          ) : (
            <div className="commodity" style={{ border: "1px solid #eee", borderRadius: "6px", padding: "24px" }}>
              <p style={{ color: "#777", marginBottom: "16px" }}>You don't have a commodity account</p>
              <button
                type="button"
                className="btn btn-blue"
                style={{ border: "none", cursor: "pointer" }}
                onClick={handleActivateCommodity}
              >
                Open Commodity Account
              </button>
            </div>
          )}

          <div style={{ marginTop: "24px" }}>
            <h6 style={{ fontWeight: 600, marginBottom: "10px" }}>Recent Transfers</h6>
            {transactions.length === 0 ? (
              <p style={{ fontSize: "0.8rem", color: "#888" }}>No recent fund transfers.</p>
            ) : (
              <div style={{ border: "1px solid #eee", borderRadius: "6px", padding: "10px" }}>
                {transactions.slice(0, 6).map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "6px 0",
                      borderBottom: "1px solid #f5f5f5",
                      fontSize: "0.8rem",
                    }}
                  >
                    <div>
                      <strong>{t.type}</strong>
                      <div style={{ fontSize: "0.7rem", color: "#888" }}>{t.method}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <strong style={{ color: t.type === "PAYIN" ? "#2e7d32" : "#333" }}>
                        {t.type === "PAYIN" ? "+" : "-"}₹{Number(t.amount).toLocaleString("en-IN")}
                      </strong>
                      <div style={{ fontSize: "0.68rem", color: "#2e7d32" }}>{t.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {modalMode && (
        <div className="kite-modal-backdrop" onClick={() => setModalMode(null)}>
          <div className="kite-modal" style={{ maxWidth: "400px" }} onClick={(e) => e.stopPropagation()}>
            <div className="kite-modal-header">
              <h5 style={{ margin: 0 }}>{modalMode === "add" ? "Add Funds" : "Withdraw Funds"}</h5>
              <button className="kite-close-btn" onClick={() => setModalMode(null)}>&times;</button>
            </div>
            <form onSubmit={handleFundSubmit} className="kite-modal-body">
              <div className="mb-3">
                <label className="form-label small fw-semibold">Amount (₹)</label>
                <input
                  type="number"
                  min="100"
                  step="100"
                  className="form-control"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
                <div style={{ display: "flex", gap: "6px", marginTop: "8px" }}>
                  {[2000, 5000, 10000, 50000].map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      className="mini-btn"
                      onClick={() => setAmount(String(preset))}
                    >
                      +₹{preset.toLocaleString("en-IN")}
                    </button>
                  ))}
                </div>
              </div>

              {modalMode === "add" ? (
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Payment Method</label>
                  <select className="form-select form-select-sm" value={method} onChange={(e) => setMethod(e.target.value)}>
                    <option>UPI (Instant • Zero Cost)</option>
                    <option>NetBanking (HDFC Bank)</option>
                    <option>IMPS / NEFT</option>
                  </select>
                </div>
              ) : (
                <div className="mb-3" style={{ fontSize: "0.8rem", color: "#666" }}>
                  Withdrawable balance: <strong>₹{fmt(funds.availableCash)}</strong>
                  <br />
                  Destination: HDFC Bank •••• 4821
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn w-100"
                style={{
                  background: modalMode === "add" ? "#4caf50" : "#4184f3",
                  color: "#fff",
                  border: "none",
                }}
              >
                {loading ? "Processing..." : modalMode === "add" ? "Proceed to Pay" : "Confirm Withdrawal"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Funds;
