import React, { useState, useContext } from "react";
import { Tooltip, Grow } from "@mui/material";
import {
  BarChartOutlined,
  DeleteOutline,
  KeyboardArrowDown,
  KeyboardArrowUp,
  InfoOutlined,
} from "@mui/icons-material";
import api from "../api";
import GeneralContext from "./GeneralContext";
import { DoughnutChart } from "./DoughnoutChart";

const WatchList = () => {
  const {
    watchlists,
    setWatchlists,
    activeWatchlistTab,
    setActiveWatchlistTab,
    quotes,
    showToast,
  } = useContext(GeneralContext);

  const [searchQuery, setSearchQuery] = useState("");
  const currentList = watchlists[String(activeWatchlistTab)] || [];

  const searchResults = searchQuery.trim()
    ? quotes.filter(
        (q) =>
          q.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          q.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleAddSymbol = async (symbol) => {
    try {
      const res = await api.post("/api/watchlist/add", {
        tab: activeWatchlistTab,
        symbol,
      });
      setWatchlists(res.data);
      showToast(`Added ${symbol} to Watchlist ${activeWatchlistTab}`);
    } catch (err) {
      showToast(err.response?.data?.error || "Could not add stock", "error");
    }
  };

  const handleRemoveSymbol = async (symbol) => {
    try {
      const res = await api.delete(
        `/api/watchlist/${activeWatchlistTab}/${encodeURIComponent(symbol)}`
      );
      setWatchlists(res.data);
      showToast(`Removed ${symbol} from Watchlist ${activeWatchlistTab}`);
    } catch (err) {
      showToast("Failed to remove stock", "error");
    }
  };

  const chartData = {
    labels: currentList.map((s) => s.symbol || s.name),
    datasets: [
      {
        label: "LTP (₹)",
        data: currentList.map((s) => s.price),
        backgroundColor: [
          "rgba(65, 132, 243, 0.55)",
          "rgba(255, 87, 34, 0.55)",
          "rgba(76, 175, 80, 0.55)",
          "rgba(255, 206, 86, 0.55)",
          "rgba(153, 102, 255, 0.55)",
          "rgba(54, 162, 235, 0.55)",
          "rgba(255, 99, 132, 0.55)",
        ],
        borderColor: [
          "rgba(65, 132, 243, 1)",
          "rgba(255, 87, 34, 1)",
          "rgba(76, 175, 80, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 99, 132, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="watchlist-container">
      <div className="search-container">
        <input
          type="text"
          name="search"
          id="search"
          placeholder="Search eg: infy, bse, nifty ce, gold mcx"
          className="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            style={{
              position: "absolute",
              right: "65px",
              border: "none",
              background: "transparent",
              color: "#888",
              cursor: "pointer",
              fontSize: "0.9rem",
            }}
          >
            &times;
          </button>
        ) : null}
        <span className="counts">{currentList.length} / 50</span>
      </div>

      {searchQuery.trim() ? (
        <ul className="list" style={{ paddingBottom: "48px" }}>
          {searchResults.length === 0 ? (
            <li style={{ textAlign: "center", color: "#999", fontSize: "0.82rem" }}>
              No instruments matching "{searchQuery}"
            </li>
          ) : (
            searchResults.map((inst) => {
              const inList = currentList.some((s) => (s.symbol || s.name) === inst.symbol);
              return (
                <li key={inst.symbol} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: "0.82rem" }}>{inst.symbol}</div>
                    <div style={{ fontSize: "0.7rem", color: "#888" }}>
                      {inst.exchange} • {inst.name}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "0.8rem" }}>₹{inst.price.toFixed(2)}</span>
                    {inList ? (
                      <button
                        type="button"
                        onClick={() => handleRemoveSymbol(inst.symbol)}
                        style={{
                          padding: "3px 8px",
                          fontSize: "0.72rem",
                          background: "#ffebee",
                          color: "#c62828",
                          border: "1px solid #ef9a9a",
                          borderRadius: "3px",
                          cursor: "pointer",
                        }}
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAddSymbol(inst.symbol)}
                        style={{
                          padding: "3px 10px",
                          fontSize: "0.72rem",
                          background: "#e3f2fd",
                          color: "#1565c0",
                          border: "1px solid #90caf9",
                          borderRadius: "3px",
                          cursor: "pointer",
                        }}
                      >
                        + Add
                      </button>
                    )}
                  </div>
                </li>
              );
            })
          )}
        </ul>
      ) : (
        <>
          <ul className="list">
            {currentList.map((stock) => (
              <WatchListItem
                stock={stock}
                key={stock.symbol || stock.name}
                onRemove={() => handleRemoveSymbol(stock.symbol || stock.name)}
              />
            ))}
          </ul>

          {currentList.length > 0 && (
            <div style={{ padding: "0 20px 64px" }}>
              <DoughnutChart data={chartData} />
            </div>
          )}
        </>
      )}

      <div className="watchlist-number">
        <ul>
          {[1, 2, 3, 4, 5].map((tab) => (
            <li
              key={tab}
              onClick={() => setActiveWatchlistTab(tab)}
              style={{
                color: activeWatchlistTab === tab ? "#f56834" : undefined,
                fontWeight: activeWatchlistTab === tab ? 600 : 400,
                backgroundColor: activeWatchlistTab === tab ? "rgba(245, 104, 52, 0.08)" : undefined,
              }}
            >
              {tab}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default WatchList;

const WatchListItem = ({ stock, onRemove }) => {
  const [showWatchlistActions, setShowWatchlistActions] = useState(false);
  const [showDepth, setShowDepth] = useState(false);
  const [depth, setDepth] = useState(null);
  const symbol = stock.symbol || stock.name;

  const toggleDepth = async () => {
    if (!showDepth) {
      try {
        const res = await api.get(`/api/market/depth/${encodeURIComponent(symbol)}`);
        setDepth(res.data);
      } catch {}
    }
    setShowDepth((prev) => !prev);
  };

  return (
    <li
      onMouseEnter={() => setShowWatchlistActions(true)}
      onMouseLeave={() => setShowWatchlistActions(false)}
    >
      <div className="item">
        <div>
          <p className={stock.isDown ? "down" : "up"} style={{ margin: 0, fontWeight: 500 }}>
            {symbol}
          </p>
          <span style={{ fontSize: "0.64rem", color: "#999" }}>{stock.exchange || "NSE"}</span>
        </div>
        <div className="item-info">
          <span className="percent">{stock.percent}</span>
          {stock.isDown ? (
            <KeyboardArrowDown className="down" />
          ) : (
            <KeyboardArrowUp className="up" />
          )}
          <span className={`price ${stock.isDown ? "down" : "up"}`} style={{ fontWeight: 500 }}>
            {Number(stock.price).toFixed(2)}
          </span>
        </div>
      </div>

      {showWatchlistActions && (
        <WatchListActions uid={symbol} onToggleDepth={toggleDepth} onRemove={onRemove} />
      )}

      {showDepth && depth && (
        <div
          style={{
            marginTop: "10px",
            padding: "8px",
            background: "#fafafa",
            borderRadius: "4px",
            border: "1px solid #eee",
            fontSize: "0.72rem",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            <div>
              <div style={{ fontWeight: 600, color: "#4184f3", marginBottom: "4px" }}>BID (QTY)</div>
              {depth.bids.slice(0, 3).map((b, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", color: "#4184f3" }}>
                  <span>{b.price.toFixed(2)}</span>
                  <span>{b.qty}</span>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontWeight: 600, color: "#ff5722", marginBottom: "4px" }}>ASK (QTY)</div>
              {depth.asks.slice(0, 3).map((a, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", color: "#ff5722" }}>
                  <span>{a.price.toFixed(2)}</span>
                  <span>{a.qty}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: "6px", paddingTop: "6px", borderTop: "1px solid #eee", display: "flex", justifyContent: "space-between", color: "#666" }}>
            <span>O: {depth.ohlc.open}</span>
            <span>H: {depth.ohlc.high}</span>
            <span>L: {depth.ohlc.low}</span>
            <span>52W: {depth.ohlc.week52Low}-{depth.ohlc.week52High}</span>
          </div>
        </div>
      )}
    </li>
  );
};

const WatchListActions = ({ uid, onToggleDepth, onRemove }) => {
  const { openBuyWindow, openSellWindow, openChartModal } = useContext(GeneralContext);

  return (
    <span className="actions">
      <span>
        <Tooltip title="Buy (B)" placement="top" arrow TransitionComponent={Grow}>
          <button className="buy" onClick={() => openBuyWindow(uid)}>
            B
          </button>
        </Tooltip>
        <Tooltip title="Sell (S)" placement="top" arrow TransitionComponent={Grow}>
          <button className="sell" onClick={() => openSellWindow(uid)}>
            S
          </button>
        </Tooltip>
        <Tooltip title="Market Depth" placement="top" arrow TransitionComponent={Grow}>
          <button className="action" onClick={onToggleDepth}>
            <InfoOutlined className="icon" />
          </button>
        </Tooltip>
        <Tooltip title="Chart & Analytics (A)" placement="top" arrow TransitionComponent={Grow}>
          <button className="action" onClick={() => openChartModal(uid)}>
            <BarChartOutlined className="icon" />
          </button>
        </Tooltip>
        <Tooltip title="Remove from Watchlist" placement="top" arrow TransitionComponent={Grow}>
          <button className="action" onClick={onRemove}>
            <DeleteOutline className="icon" />
          </button>
        </Tooltip>
      </span>
    </span>
  );
};
