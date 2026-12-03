import React, { useContext } from "react";
import Menu from "./Menu";
import GeneralContext from "./GeneralContext";

const TopBar = () => {
  const { indices, liveMarket, setLiveMarket } = useContext(GeneralContext);
  const nifty = indices.NIFTY50 || { price: 24486.25, change: 124.15, percent: "+0.51%", isDown: false };
  const sensex = indices.SENSEX || { price: 80845.6, change: 387.4, percent: "+0.48%", isDown: false };

  return (
    <div className="topbar-container">
      <div className="indices-container">
        <div className="nifty">
          <p className="index">NIFTY 50</p>
          <p className={`index-points ${nifty.isDown ? "down" : "up"}`}>
            {Number(nifty.price).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="percent">
            {nifty.change >= 0 ? "+" : ""}
            {Number(nifty.change).toFixed(2)} ({nifty.percent})
          </p>
        </div>

        <div className="sensex">
          <p className="index">SENSEX</p>
          <p className={`index-points ${sensex.isDown ? "down" : "up"}`}>
            {Number(sensex.price).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="percent">
            {sensex.change >= 0 ? "+" : ""}
            {Number(sensex.change).toFixed(2)} ({sensex.percent})
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLiveMarket(!liveMarket)}
          title="Toggle simulated live market feed"
          style={{
            border: "none",
            background: liveMarket ? "#e8f5e9" : "#f5f5f5",
            color: liveMarket ? "#2e7d32" : "#757575",
            fontSize: "0.68rem",
            fontWeight: 600,
            padding: "3px 8px",
            borderRadius: "12px",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          ● {liveMarket ? "LIVE" : "PAUSED"}
        </button>
      </div>

      <Menu />
    </div>
  );
};

export default TopBar;
