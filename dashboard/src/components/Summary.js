import React, { useContext } from "react";
import { Link } from "react-router-dom";
import GeneralContext from "./GeneralContext";

const formatCompact = (val) => {
  const num = Number(val) || 0;
  if (Math.abs(num) >= 100000) return `${(num / 100000).toFixed(2)}L`;
  if (Math.abs(num) >= 1000) return `${(num / 1000).toFixed(2)}k`;
  return num.toFixed(2);
};

const Summary = () => {
  const { user, holdings, positions, orders, fundsData } = useContext(GeneralContext);
  const funds = fundsData?.funds || {};

  const totalInvestment = holdings.reduce((acc, s) => acc + s.avg * s.qty, 0);
  const currentValue = holdings.reduce((acc, s) => acc + s.price * s.qty, 0);
  const holdingsPnL = currentValue - totalInvestment;
  const holdingsPct = totalInvestment > 0 ? ((holdingsPnL / totalInvestment) * 100).toFixed(2) : "0.00";
  const isHoldingsProfit = holdingsPnL >= 0;

  const positionsPnL = positions.reduce((acc, p) => acc + (p.price - p.avg) * p.qty, 0);

  return (
    <>
      <div className="username">
        <h6>Hi, {user?.name?.split(" ")[0] || "Trader"}!</h6>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <i className="fa-regular fa-clock section-icon"></i>
          <p>Equity</p>
        </span>

        <div className="data" style={{ width: "85%" }}>
          <div className="first">
            <h3>{formatCompact(funds.availableCash)}</h3>
            <p>Margin available</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Margins used <span>{formatCompact(funds.usedMargin)}</span>
            </p>
            <p>
              Opening balance <span>{formatCompact(funds.openingBalance)}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <i className="fa-solid fa-briefcase section-icon"></i>
          <p>Holdings ({holdings.length})</p>
        </span>

        <div className="data" style={{ width: "85%" }}>
          <div className="first">
            <h3 className={isHoldingsProfit ? "profit" : "loss"}>
              {isHoldingsProfit ? "+" : ""}
              {formatCompact(holdingsPnL)}{" "}
              <small style={{ color: isHoldingsProfit ? "#48c237" : "#fa764e" }}>
                ({isHoldingsProfit ? "+" : ""}
                {holdingsPct}%)
              </small>
            </h3>
            <p>P&amp;L</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Current Value <span>₹{currentValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
            </p>
            <p>
              Investment <span>₹{totalInvestment.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginTop: "8px" }}>
          <div style={{ border: "1px solid #eee", borderRadius: "6px", padding: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <span style={{ fontWeight: 500, fontSize: "0.95rem" }}>Positions ({positions.length})</span>
              <Link to="/positions" style={{ fontSize: "0.78rem", color: "#4184f3", textDecoration: "none" }}>
                View all &rarr;
              </Link>
            </div>
            <div style={{ fontSize: "1.4rem", fontWeight: 400 }} className={positionsPnL >= 0 ? "profit" : "loss"}>
              {positionsPnL >= 0 ? "+" : ""}₹{positionsPnL.toFixed(2)}
            </div>
            <div style={{ fontSize: "0.76rem", color: "#888", marginTop: "4px" }}>Live Intraday &amp; Overnight MTM</div>
          </div>

          <div style={{ border: "1px solid #eee", borderRadius: "6px", padding: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <span style={{ fontWeight: 500, fontSize: "0.95rem" }}>Recent Orders ({orders.length})</span>
              <Link to="/orders" style={{ fontSize: "0.78rem", color: "#4184f3", textDecoration: "none" }}>
                Order book &rarr;
              </Link>
            </div>
            {orders.length === 0 ? (
              <div style={{ fontSize: "0.82rem", color: "#888" }}>No orders placed today.</div>
            ) : (
              orders.slice(0, 3).map((o) => (
                <div
                  key={o._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.8rem",
                    padding: "4px 0",
                    borderBottom: "1px solid #f5f5f5",
                  }}
                >
                  <span>
                    <strong style={{ color: o.mode === "BUY" ? "#4184f3" : "#ff5722" }}>{o.mode}</strong> {o.name} x{o.qty}
                  </span>
                  <span style={{ color: "#666" }}>₹{Number(o.price).toFixed(2)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Summary;
