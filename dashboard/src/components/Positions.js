import React, { useContext } from "react";
import api from "../api";
import GeneralContext from "./GeneralContext";

const Positions = () => {
  const { positions, refreshAll, showToast, openChartModal } = useContext(GeneralContext);

  const totalPnL = positions.reduce((acc, s) => acc + (s.price - s.avg) * s.qty, 0);

  const handleExit = async (pos) => {
    try {
      await api.post("/api/positions/exit", { name: pos.name, product: pos.product });
      await refreshAll();
      showToast(`Squared off ${pos.name} (${pos.product})`);
    } catch (err) {
      showToast(err.response?.data?.error || "Exit failed", "error");
    }
  };

  const handleExitAll = async () => {
    try {
      await api.post("/api/positions/exit-all");
      await refreshAll();
      showToast("All open positions squared off");
    } catch (err) {
      showToast(err.response?.data?.error || "Exit all failed", "error");
    }
  };

  const handleConvert = async (pos) => {
    try {
      await api.post("/api/positions/convert", { name: pos.name, product: pos.product });
      await refreshAll();
      showToast(`Converted ${pos.name} from ${pos.product}`);
    } catch (err) {
      showToast(err.response?.data?.error || "Convert failed", "error");
    }
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h3 className="title" style={{ margin: 0 }}>
          Positions ({positions.length})
        </h3>
        {positions.length > 0 && (
          <button className="mini-btn red" style={{ padding: "6px 14px" }} onClick={handleExitAll}>
            Exit All Positions
          </button>
        )}
      </div>

      {positions.length === 0 ? (
        <div className="no-orders">
          <p>No open intraday or overnight positions right now.</p>
        </div>
      ) : (
        <>
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Instrument</th>
                  <th>Qty.</th>
                  <th>Avg.</th>
                  <th>LTP</th>
                  <th>P&amp;L</th>
                  <th>Chg.</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((stock, index) => {
                  const pnl = (stock.price - stock.avg) * stock.qty;
                  const isProfit = pnl >= 0.0;
                  const profClass = isProfit ? "profit" : "loss";
                  const dayClass = stock.isLoss ? "loss" : "profit";

                  return (
                    <tr key={stock._id || index}>
                      <td>
                        <span
                          style={{
                            padding: "2px 6px",
                            borderRadius: "3px",
                            fontSize: "0.72rem",
                            background: stock.product === "MIS" ? "#fff3e0" : "#e3f2fd",
                            color: stock.product === "MIS" ? "#e65100" : "#1565c0",
                            fontWeight: 600,
                          }}
                        >
                          {stock.product}
                        </span>
                      </td>
                      <td>
                        <strong style={{ cursor: "pointer" }} onClick={() => openChartModal(stock.name)}>
                          {stock.name}
                        </strong>
                      </td>
                      <td>{stock.qty}</td>
                      <td>{Number(stock.avg).toFixed(2)}</td>
                      <td>{Number(stock.price).toFixed(2)}</td>
                      <td className={profClass}>{pnl.toFixed(2)}</td>
                      <td className={dayClass}>{stock.day}</td>
                      <td>
                        <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                          {stock.product !== "NRML" && (
                            <button className="mini-btn blue" onClick={() => handleConvert(stock)}>
                              Convert to {stock.product === "MIS" ? "CNC" : "MIS"}
                            </button>
                          )}
                          <button className="mini-btn red" onClick={() => handleExit(stock)}>
                            Exit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: "20px", padding: "14px 18px", background: "#fafafa", borderRadius: "6px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#666", fontSize: "0.9rem" }}>Total Open MTM P&amp;L</span>
            <strong style={{ fontSize: "1.2rem", color: totalPnL >= 0 ? "#48c237" : "#fa764e" }}>
              {totalPnL >= 0 ? "+" : ""}₹{totalPnL.toFixed(2)}
            </strong>
          </div>
        </>
      )}
    </>
  );
};

export default Positions;
