import React, { useState, useEffect, useContext } from "react";
import api from "../api";
import GeneralContext from "./GeneralContext";
import "./BuyActionWindow.css";

const BuyActionWindow = ({ uid, initialMode = "BUY", defaultQty = 1, defaultProduct = "CNC" }) => {
  const { quotes, fundsData, closeBuyWindow, refreshAll, showToast } = useContext(GeneralContext);
  const quote = quotes.find((q) => q.symbol === uid);
  const livePrice = quote ? quote.price : 0;

  const [mode, setMode] = useState(initialMode); // BUY | SELL
  const [exchange, setExchange] = useState(quote?.exchange || "NSE");
  const [product, setProduct] = useState(defaultProduct); // CNC | MIS | NRML
  const [orderType, setOrderType] = useState("MARKET"); // MARKET | LIMIT | SL | SL-M
  const [validity, setValidity] = useState("DAY"); // DAY | IOC
  const [stockQuantity, setStockQuantity] = useState(defaultQty || 1);
  const [stockPrice, setStockPrice] = useState(livePrice || 0);
  const [triggerPrice, setTriggerPrice] = useState(0);
  const [createGtt, setCreateGtt] = useState(false);
  const [gttTrigger, setGttTrigger] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (livePrice && orderType === "MARKET") {
      setStockPrice(livePrice);
    }
  }, [livePrice, orderType]);

  useEffect(() => {
    if (livePrice && !gttTrigger) {
      setGttTrigger(+(livePrice * (mode === "BUY" ? 0.97 : 1.05)).toFixed(2));
    }
  }, [livePrice, mode, gttTrigger]);

  const effectivePrice = orderType === "MARKET" || orderType === "SL-M" ? livePrice : Number(stockPrice) || 0;
  const qtyNum = Math.max(1, Number(stockQuantity) || 1);
  const leverage = product === "MIS" ? 0.2 : product === "NRML" ? 0.25 : 1.0;
  const approxCharges = +(effectivePrice * qtyNum * 0.0012 + (product === "CNC" ? 0 : 20)).toFixed(2);
  const requiredMargin = +(effectivePrice * qtyNum * leverage + approxCharges).toFixed(2);
  const availableCash = fundsData?.funds?.availableCash ?? 0;

  const isBuy = mode === "BUY";
  const accentColor = isBuy ? "#4184f3" : "#ff5722";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await api.post("/api/orders/place", {
        name: uid,
        exchange,
        qty: qtyNum,
        price: effectivePrice,
        triggerPrice: Number(triggerPrice) || 0,
        mode,
        product,
        orderType,
        validity,
      });

      if (createGtt && Number(gttTrigger) > 0) {
        await api.post("/api/gtt", {
          symbol: uid,
          exchange,
          mode: mode === "BUY" ? "SELL" : "BUY",
          triggerPrice: Number(gttTrigger),
          limitPrice: Number(gttTrigger),
          qty: qtyNum,
          product,
        });
      }

      await refreshAll();
      showToast(`${mode} ${qtyNum} ${uid}: ${res.data?.order?.statusMessage || "Order placed"}`);
      closeBuyWindow();
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Order failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" id="buy-window">
      <div className="header" style={{ background: accentColor }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>
            {isBuy ? "Buy" : "Sell"} {uid}{" "}
            <span>{exchange} ₹{livePrice.toFixed(2)}</span>
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <label style={{ color: "#fff", fontSize: "0.75rem", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={!isBuy}
                onChange={() => setMode(isBuy ? "SELL" : "BUY")}
                style={{ marginRight: "4px" }}
              />
              Switch to {isBuy ? "Sell" : "Buy"}
            </label>
          </div>
        </div>
        <div className="market-options" style={{ marginTop: "6px" }}>
          <label>
            <input
              type="radio"
              name="exchange"
              checked={exchange === "NSE"}
              onChange={() => setExchange("NSE")}
            />
            NSE: ₹{livePrice.toFixed(2)}
          </label>
          <label style={{ marginLeft: "12px" }}>
            <input
              type="radio"
              name="exchange"
              checked={exchange === "BSE"}
              onChange={() => setExchange("BSE")}
            />
            BSE: ₹{(livePrice + 0.15).toFixed(2)}
          </label>
        </div>
      </div>

      <div className="tab">
        <button
          type="button"
          className={product === "MIS" ? "active-tab" : ""}
          style={{ color: product === "MIS" ? accentColor : "#666" }}
          onClick={() => setProduct("MIS")}
        >
          Intraday <span>MIS (5x)</span>
        </button>
        <button
          type="button"
          className={product === "CNC" ? "active-tab" : ""}
          style={{ color: product === "CNC" ? accentColor : "#666" }}
          onClick={() => setProduct("CNC")}
        >
          Longterm <span>CNC</span>
        </button>
        <button
          type="button"
          className={product === "NRML" ? "active-tab" : ""}
          style={{ color: product === "NRML" ? accentColor : "#666" }}
          onClick={() => setProduct("NRML")}
        >
          Overnight <span>NRML</span>
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="regular-order">
          {error && (
            <div style={{ background: "#ffebee", color: "#c62828", padding: "8px 10px", borderRadius: "4px", fontSize: "0.78rem", marginBottom: "10px" }}>
              {error}
            </div>
          )}

          <div className="inputs">
            <fieldset>
              <legend>Qty.</legend>
              <input
                type="number"
                min="1"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
              />
            </fieldset>

            <fieldset>
              <legend>Price</legend>
              <input
                type="number"
                step="0.05"
                disabled={orderType === "MARKET" || orderType === "SL-M"}
                value={orderType === "MARKET" || orderType === "SL-M" ? livePrice : stockPrice}
                onChange={(e) => setStockPrice(e.target.value)}
              />
            </fieldset>

            <fieldset>
              <legend>Trigger price</legend>
              <input
                type="number"
                step="0.05"
                disabled={orderType === "MARKET" || orderType === "LIMIT"}
                value={orderType === "SL" || orderType === "SL-M" ? triggerPrice : 0}
                onChange={(e) => setTriggerPrice(e.target.value)}
              />
            </fieldset>
          </div>

          <div className="order-type-row">
            <div style={{ display: "flex", gap: "12px", fontSize: "0.78rem" }}>
              {["MARKET", "LIMIT", "SL", "SL-M"].map((t) => (
                <label key={t} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <input
                    type="radio"
                    name="orderType"
                    checked={orderType === t}
                    onChange={() => setOrderType(t)}
                  />
                  {t}
                </label>
              ))}
            </div>

            <div style={{ display: "flex", gap: "10px", fontSize: "0.78rem" }}>
              {["DAY", "IOC"].map((v) => (
                <label key={v} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <input
                    type="radio"
                    name="validity"
                    checked={validity === v}
                    onChange={() => setValidity(v)}
                  />
                  {v}
                </label>
              ))}
            </div>
          </div>

          <div style={{ marginTop: "12px", paddingTop: "10px", borderTop: "1px solid #f0f0f0", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.78rem" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", color: "#555" }}>
              <input
                type="checkbox"
                checked={createGtt}
                onChange={(e) => setCreateGtt(e.target.checked)}
              />
              Set GTT Stop-Loss / Target
            </label>
            {createGtt && (
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span>Trigger ₹</span>
                <input
                  type="number"
                  step="0.05"
                  value={gttTrigger}
                  onChange={(e) => setGttTrigger(e.target.value)}
                  style={{ width: "85px", padding: "3px 6px", border: "1px solid #ccc", borderRadius: "3px" }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="buttons">
          <div style={{ fontSize: "0.75rem", color: "#555" }}>
            <div>
              Margin: <strong style={{ color: accentColor }}>₹{requiredMargin.toLocaleString("en-IN")}</strong>{" "}
              <span style={{ color: "#888" }}>(Avail: ₹{availableCash.toLocaleString("en-IN")})</span>
            </div>
            <div style={{ color: "#888" }}>Est. charges: ₹{approxCharges}</div>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="submit"
              disabled={submitting}
              className="btn"
              style={{ background: accentColor, border: "none", cursor: "pointer" }}
            >
              {submitting ? "Placing..." : isBuy ? "Buy" : "Sell"}
            </button>
            <button
              type="button"
              className="btn btn-grey"
              style={{ border: "none", cursor: "pointer" }}
              onClick={closeBuyWindow}
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default BuyActionWindow;
