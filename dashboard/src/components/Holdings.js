import React, { useState, useContext } from "react";
import { VerticalGraph } from "./VerticalGraph";
import GeneralContext from "./GeneralContext";

const Holdings = () => {
  const { holdings, openBuyWindow, openSellWindow, openChartModal } = useContext(GeneralContext);
  const [filter, setFilter] = useState("");

  const filteredHoldings = holdings.filter((h) =>
    h.name.toLowerCase().includes(filter.toLowerCase())
  );

  const labels = filteredHoldings.map((subArray) => subArray.name);

  const data = {
    labels,
    datasets: [
      {
        label: "LTP (₹)",
        data: filteredHoldings.map((stock) => stock.price),
        backgroundColor: "rgba(65, 132, 243, 0.65)",
      },
      {
        label: "Avg Cost (₹)",
        data: filteredHoldings.map((stock) => stock.avg),
        backgroundColor: "rgba(255, 87, 34, 0.45)",
      },
    ],
  };

  const totalInvestment = holdings.reduce((acc, stock) => acc + stock.avg * stock.qty, 0);
  const currentValue = holdings.reduce((acc, stock) => acc + stock.price * stock.qty, 0);
  const totalPnL = currentValue - totalInvestment;
  const pnlPercent = totalInvestment > 0 ? ((totalPnL / totalInvestment) * 100).toFixed(2) : "0.00";
  const isOverallProfit = totalPnL >= 0;

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h3 className="title" style={{ margin: 0 }}>
          Holdings ({holdings.length})
        </h3>
        <input
          type="text"
          placeholder="Search holdings..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            padding: "6px 12px",
            border: "1px solid #ddd",
            borderRadius: "4px",
            fontSize: "0.82rem",
            width: "220px",
          }}
        />
      </div>

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Avg. cost</th>
              <th>LTP</th>
              <th>Cur. val</th>
              <th>P&amp;L</th>
              <th>Net chg.</th>
              <th>Day chg.</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredHoldings.map((stock, index) => {
              const curValue = stock.price * stock.qty;
              const pnl = curValue - stock.avg * stock.qty;
              const isProfit = pnl >= 0.0;
              const profClass = isProfit ? "profit" : "loss";
              const dayClass = stock.isLoss ? "loss" : "profit";

              return (
                <tr key={stock._id || index}>
                  <td>
                    <strong style={{ cursor: "pointer" }} onClick={() => openChartModal(stock.name)}>
                      {stock.name}
                    </strong>
                  </td>
                  <td>{stock.qty}</td>
                  <td>{Number(stock.avg).toFixed(2)}</td>
                  <td>{Number(stock.price).toFixed(2)}</td>
                  <td>{curValue.toFixed(2)}</td>
                  <td className={profClass}>{pnl.toFixed(2)}</td>
                  <td className={profClass}>{stock.net}</td>
                  <td className={dayClass}>{stock.day}</td>
                  <td>
                    <div style={{ display: "flex", gap: "4px", justifyContent: "flex-end" }}>
                      <button
                        className="mini-btn blue"
                        onClick={() => openBuyWindow(stock.name, "BUY", 1, "CNC")}
                      >
                        Add
                      </button>
                      <button
                        className="mini-btn red"
                        onClick={() => openSellWindow(stock.name, stock.qty, "CNC")}
                      >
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

      <div className="row">
        <div className="col">
          <h5>
            ₹{totalInvestment.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h5>
          <p>Total investment</p>
        </div>
        <div className="col">
          <h5>
            ₹{currentValue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h5>
          <p>Current value</p>
        </div>
        <div className="col">
          <h5 className={isOverallProfit ? "profit" : "loss"} style={{ color: isOverallProfit ? "#48c237" : "#fa764e" }}>
            {isOverallProfit ? "+" : ""}
            ₹{totalPnL.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{" "}
            ({isOverallProfit ? "+" : ""}
            {pnlPercent}%)
          </h5>
          <p>P&amp;L</p>
        </div>
      </div>

      <div style={{ marginTop: "28px" }}>
        <VerticalGraph data={data} />
      </div>
    </>
  );
};

export default Holdings;
