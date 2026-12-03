import React, { useState, useEffect, useContext } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import api from "../api";
import GeneralContext from "./GeneralContext";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const StockChartModal = ({ symbol, onClose }) => {
  const { quotes, openBuyWindow, openSellWindow } = useContext(GeneralContext);
  const [range, setRange] = useState("1M");
  const [history, setHistory] = useState([]);
  const [depth, setDepth] = useState(null);

  const quote = quotes.find((q) => q.symbol === symbol);

  useEffect(() => {
    api
      .get(`/api/market/history/${encodeURIComponent(symbol)}?range=${range}`)
      .then((res) => setHistory(res.data?.series || []))
      .catch(() => {});
  }, [symbol, range]);

  useEffect(() => {
    api
      .get(`/api/market/depth/${encodeURIComponent(symbol)}`)
      .then((res) => setDepth(res.data))
      .catch(() => {});
  }, [symbol, quote?.price]);

  const prices = history.map((pt) => pt.price);
  const isUp = prices.length > 1 ? prices[prices.length - 1] >= prices[0] : !quote?.isDown;

  // Compute 5-point moving average overlay
  const sma = prices.map((_, idx) => {
    const start = Math.max(0, idx - 4);
    const slice = prices.slice(start, idx + 1);
    return +(slice.reduce((a, b) => a + b, 0) / slice.length).toFixed(2);
  });

  const chartData = {
    labels: history.map((pt) => pt.label),
    datasets: [
      {
        label: `${symbol} Price (₹)`,
        data: prices,
        borderColor: isUp ? "#26a69a" : "#ef5350",
        backgroundColor: isUp ? "rgba(38, 166, 154, 0.12)" : "rgba(239, 83, 80, 0.12)",
        fill: true,
        tension: 0.25,
        pointRadius: 2,
      },
      {
        label: "SMA (5)",
        data: sma,
        borderColor: "#4184f3",
        borderDash: [4, 4],
        borderWidth: 1.5,
        fill: false,
        pointRadius: 0,
      },
    ],
  };

  return (
    <div className="kite-modal-backdrop" onClick={onClose}>
      <div className="kite-modal" style={{ maxWidth: "780px" }} onClick={(e) => e.stopPropagation()}>
        <div className="kite-modal-header">
          <div>
            <h5 style={{ margin: 0, fontWeight: 600 }}>
              {symbol}{" "}
              <span style={{ fontSize: "0.75rem", color: "#888", fontWeight: 400 }}>
                {quote?.exchange || "NSE"} • {quote?.name || ""}
              </span>
            </h5>
            {quote && (
              <div style={{ fontSize: "0.9rem", marginTop: "4px" }}>
                <strong>₹{quote.price.toFixed(2)}</strong>{" "}
                <span className={quote.isDown ? "down" : "up"} style={{ fontWeight: 500 }}>
                  {quote.change >= 0 ? "+" : ""}{quote.change} ({quote.percent})
                </span>
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              className="buy"
              style={{ padding: "6px 14px", borderRadius: "4px", cursor: "pointer" }}
              onClick={() => { onClose(); openBuyWindow(symbol); }}
            >
              Buy
            </button>
            <button
              className="sell"
              style={{ padding: "6px 14px", borderRadius: "4px", cursor: "pointer" }}
              onClick={() => { onClose(); openSellWindow(symbol); }}
            >
              Sell
            </button>
            <button className="kite-close-btn" onClick={onClose}>&times;</button>
          </div>
        </div>

        <div className="kite-modal-body">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <div style={{ display: "flex", gap: "6px" }}>
              {["1D", "1W", "1M", "6M", "1Y"].map((tf) => (
                <button
                  key={tf}
                  className={`kite-tab-pill ${range === tf ? "active" : ""}`}
                  onClick={() => setRange(tf)}
                >
                  {tf}
                </button>
              ))}
            </div>
            {depth?.ohlc && (
              <div style={{ fontSize: "0.78rem", color: "#666", display: "flex", gap: "14px" }}>
                <span>O: <strong>{depth.ohlc.open}</strong></span>
                <span>H: <strong className="up">{depth.ohlc.high}</strong></span>
                <span>L: <strong className="down">{depth.ohlc.low}</strong></span>
                <span>Prev: <strong>{depth.ohlc.prevClose}</strong></span>
                <span>Vol: <strong>{(depth.ohlc.volume / 100000).toFixed(2)}L</strong></span>
              </div>
            )}
          </div>

          <div style={{ height: "260px", marginBottom: "18px" }}>
            <Line
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: true, position: "top" } },
                scales: { x: { grid: { display: false } } },
              }}
            />
          </div>

          {depth && (
            <div>
              <h6 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "8px", color: "#555" }}>
                Market Depth (Level 2 Order Book)
              </h6>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", fontSize: "0.78rem" }}>
                <table className="depth-table">
                  <thead>
                    <tr>
                      <th>BID</th>
                      <th>ORDERS</th>
                      <th style={{ textAlign: "right" }}>QTY</th>
                    </tr>
                  </thead>
                  <tbody>
                    {depth.bids.map((b, idx) => (
                      <tr key={idx}>
                        <td style={{ color: "#4184f3", fontWeight: 500 }}>{b.price.toFixed(2)}</td>
                        <td>{b.orders}</td>
                        <td style={{ textAlign: "right", color: "#4184f3" }}>{b.qty}</td>
                      </tr>
                    ))}
                    <tr style={{ borderTop: "1px solid #eee", fontWeight: 600 }}>
                      <td colSpan="2">Total</td>
                      <td style={{ textAlign: "right", color: "#4184f3" }}>{depth.totalBidQty}</td>
                    </tr>
                  </tbody>
                </table>

                <table className="depth-table">
                  <thead>
                    <tr>
                      <th>OFFER</th>
                      <th>ORDERS</th>
                      <th style={{ textAlign: "right" }}>QTY</th>
                    </tr>
                  </thead>
                  <tbody>
                    {depth.asks.map((a, idx) => (
                      <tr key={idx}>
                        <td style={{ color: "#ff5722", fontWeight: 500 }}>{a.price.toFixed(2)}</td>
                        <td>{a.orders}</td>
                        <td style={{ textAlign: "right", color: "#ff5722" }}>{a.qty}</td>
                      </tr>
                    ))}
                    <tr style={{ borderTop: "1px solid #eee", fontWeight: 600 }}>
                      <td colSpan="2">Total</td>
                      <td style={{ textAlign: "right", color: "#ff5722" }}>{depth.totalAskQty}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StockChartModal;
