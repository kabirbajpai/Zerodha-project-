import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import GeneralContext from "./GeneralContext";

const Orders = () => {
  const { orders, quotes, refreshAll, showToast, openBuyWindow } = useContext(GeneralContext);
  const [activeTab, setActiveTab] = useState("orders"); // orders | gtt | baskets | sip

  // GTT state
  const [gtts, setGtts] = useState([]);
  const [gttForm, setGttForm] = useState({ symbol: "INFY", mode: "BUY", triggerPrice: "", limitPrice: "", qty: 1 });

  // Baskets state
  const [baskets, setBaskets] = useState([]);
  const [newBasketName, setNewBasketName] = useState("");
  const [basketItemForm, setBasketItemForm] = useState({ basketId: "", symbol: "INFY", mode: "BUY", qty: 1, product: "CNC" });

  // SIPs state
  const [sips, setSips] = useState([]);
  const [sipForm, setSipForm] = useState({ symbol: "TCS", qty: 1, frequency: "Monthly (5th)" });

  // Order modify modal
  const [editingOrder, setEditingOrder] = useState(null);

  const loadSubData = async () => {
    try {
      const [gRes, bRes, sRes] = await Promise.all([
        api.get("/api/gtt"),
        api.get("/api/baskets"),
        api.get("/api/sips"),
      ]);
      setGtts(gRes.data || []);
      setBaskets(bRes.data || []);
      setSips(sRes.data || []);
    } catch {}
  };

  useEffect(() => {
    loadSubData();
  }, [orders.length]);

  const handleCancelOrder = async (id) => {
    try {
      await api.delete(`/api/orders/${id}`);
      await refreshAll();
      showToast("Order cancelled");
    } catch (err) {
      showToast(err.response?.data?.error || "Cancel failed", "error");
    }
  };

  const handleExecuteNow = async (id) => {
    try {
      await api.post(`/api/orders/${id}/execute`);
      await refreshAll();
      showToast("Order executed at market");
    } catch (err) {
      showToast(err.response?.data?.error || "Execution failed", "error");
    }
  };

  const handleSaveModify = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/api/orders/${editingOrder._id}`, {
        qty: editingOrder.qty,
        price: editingOrder.price,
        triggerPrice: editingOrder.triggerPrice,
      });
      setEditingOrder(null);
      await refreshAll();
      showToast("Order modified");
    } catch (err) {
      showToast(err.response?.data?.error || "Modify failed", "error");
    }
  };

  const handleCreateGtt = async (e) => {
    e.preventDefault();
    try {
      await api.post("/api/gtt", gttForm);
      setGttForm({ symbol: "INFY", mode: "BUY", triggerPrice: "", limitPrice: "", qty: 1 });
      await loadSubData();
      showToast("GTT order created");
    } catch (err) {
      showToast(err.response?.data?.error || "Failed to create GTT", "error");
    }
  };

  const handleDeleteGtt = async (id) => {
    await api.delete(`/api/gtt/${id}`);
    await loadSubData();
    showToast("GTT deleted");
  };

  const handleCreateBasket = async (e) => {
    e.preventDefault();
    if (!newBasketName.trim()) return;
    try {
      await api.post("/api/baskets", { name: newBasketName });
      setNewBasketName("");
      await loadSubData();
      showToast("Basket created");
    } catch (err) {
      showToast(err.response?.data?.error || "Failed", "error");
    }
  };

  const handleAddBasketItem = async (basketId) => {
    try {
      await api.post(`/api/baskets/${basketId}/items`, basketItemForm);
      await loadSubData();
      showToast(`Added ${basketItemForm.symbol} to basket`);
    } catch (err) {
      showToast(err.response?.data?.error || "Failed", "error");
    }
  };

  const handleExecuteBasket = async (basketId) => {
    try {
      const res = await api.post(`/api/baskets/${basketId}/execute`);
      await refreshAll();
      const ok = (res.data?.results || []).filter((r) => r.status === "SUCCESS").length;
      showToast(`Executed ${ok} orders from basket`);
    } catch (err) {
      showToast(err.response?.data?.error || "Basket execution failed", "error");
    }
  };

  const handleCreateSip = async (e) => {
    e.preventDefault();
    try {
      await api.post("/api/sips", sipForm);
      await loadSubData();
      showToast("Stock SIP created");
    } catch (err) {
      showToast(err.response?.data?.error || "Failed", "error");
    }
  };

  const openOrders = orders.filter((o) => o.status === "OPEN");
  const executedOrClosed = orders.filter((o) => o.status !== "OPEN");

  return (
    <div className="orders">
      <div className="kite-subtabs">
        {[
          { id: "orders", label: `Orders (${orders.length})` },
          { id: "gtt", label: `GTT (${gtts.length})` },
          { id: "baskets", label: `Baskets (${baskets.length})` },
          { id: "sip", label: `SIP (${sips.length})` },
        ].map((t) => (
          <button
            key={t.id}
            className={`kite-subtab ${activeTab === t.id ? "active" : ""}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "orders" && (
        <>
          {orders.length === 0 ? (
            <div className="no-orders">
              <p>You haven't placed any orders today</p>
              <Link to="/" className="btn">
                Get started
              </Link>
            </div>
          ) : (
            <>
              {openOrders.length > 0 && (
                <div style={{ marginBottom: "28px" }}>
                  <h3 className="title">Open Orders ({openOrders.length})</h3>
                  <div className="order-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>Type</th>
                          <th>Instrument</th>
                          <th>Product</th>
                          <th>Qty.</th>
                          <th>Price</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {openOrders.map((order) => (
                          <tr key={order._id}>
                            <td>{new Date(order.createdAt).toLocaleTimeString()}</td>
                            <td>
                              <span className={`badge-mode ${order.mode === "BUY" ? "buy-badge" : "sell-badge"}`}>
                                {order.mode}
                              </span>
                            </td>
                            <td>
                              <strong>{order.name}</strong>{" "}
                              <small style={{ color: "#888" }}>{order.orderType}</small>
                            </td>
                            <td>{order.product}</td>
                            <td>{order.qty}</td>
                            <td>
                              ₹{Number(order.price).toFixed(2)}
                              {order.triggerPrice > 0 && (
                                <div style={{ fontSize: "0.7rem", color: "#888" }}>
                                  Trg: ₹{order.triggerPrice}
                                </div>
                              )}
                            </td>
                            <td style={{ color: "#ef6c00", fontWeight: 500 }}>OPEN</td>
                            <td>
                              <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                                <button className="mini-btn blue" onClick={() => setEditingOrder({ ...order })}>
                                  Modify
                                </button>
                                <button className="mini-btn green" onClick={() => handleExecuteNow(order._id)}>
                                  Fill Now
                                </button>
                                <button className="mini-btn red" onClick={() => handleCancelOrder(order._id)}>
                                  Cancel
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <h3 className="title">Executed &amp; Past Orders ({executedOrClosed.length})</h3>
              <div className="order-table">
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Type</th>
                      <th>Instrument</th>
                      <th>Product</th>
                      <th>Qty.</th>
                      <th>Avg. Price</th>
                      <th>Charges</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {executedOrClosed.map((order, index) => {
                      const isBuy = order.mode === "BUY";
                      const isCancelled = order.status === "CANCELLED";
                      return (
                        <tr key={order._id || index}>
                          <td>{order.createdAt ? new Date(order.createdAt).toLocaleTimeString() : "—"}</td>
                          <td>
                            <span className={`badge-mode ${isBuy ? "buy-badge" : "sell-badge"}`}>
                              {order.mode || "BUY"}
                            </span>
                          </td>
                          <td>
                            <strong>{order.name}</strong>{" "}
                            <small style={{ color: "#888" }}>{order.exchange || "NSE"}</small>
                          </td>
                          <td>{order.product || "CNC"}</td>
                          <td>{order.qty}</td>
                          <td>₹{Number(order.price).toFixed(2)}</td>
                          <td>₹{Number(order.charges || 0).toFixed(2)}</td>
                          <td style={{ color: isCancelled ? "#757575" : "#2e7d32", fontWeight: 500, fontSize: "0.78rem" }}>
                            {order.status || "EXECUTED"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      {activeTab === "gtt" && (
        <div>
          <h3 className="title">Good Till Triggered (GTT)</h3>
          <form onSubmit={handleCreateGtt} className="kite-inline-form">
            <select
              value={gttForm.symbol}
              onChange={(e) => setGttForm({ ...gttForm, symbol: e.target.value })}
            >
              {quotes.map((q) => (
                <option key={q.symbol} value={q.symbol}>
                  {q.symbol} (₹{q.price})
                </option>
              ))}
            </select>
            <select
              value={gttForm.mode}
              onChange={(e) => setGttForm({ ...gttForm, mode: e.target.value })}
            >
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </select>
            <input
              type="number"
              min="1"
              placeholder="Qty"
              value={gttForm.qty}
              onChange={(e) => setGttForm({ ...gttForm, qty: e.target.value })}
              required
            />
            <input
              type="number"
              step="0.05"
              placeholder="Trigger Price ₹"
              value={gttForm.triggerPrice}
              onChange={(e) => setGttForm({ ...gttForm, triggerPrice: e.target.value })}
              required
            />
            <input
              type="number"
              step="0.05"
              placeholder="Limit Price ₹"
              value={gttForm.limitPrice}
              onChange={(e) => setGttForm({ ...gttForm, limitPrice: e.target.value })}
            />
            <button type="submit" className="mini-btn blue" style={{ padding: "8px 16px" }}>
              + New GTT
            </button>
          </form>

          <div className="order-table" style={{ marginTop: "16px" }}>
            <table>
              <thead>
                <tr>
                  <th>Instrument</th>
                  <th>Type</th>
                  <th>Qty.</th>
                  <th>Trigger Price</th>
                  <th>Limit Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {gtts.map((g) => (
                  <tr key={g.id}>
                    <td><strong>{g.symbol}</strong></td>
                    <td>
                      <span className={`badge-mode ${g.mode === "BUY" ? "buy-badge" : "sell-badge"}`}>{g.mode}</span>
                    </td>
                    <td>{g.qty}</td>
                    <td>₹{g.triggerPrice}</td>
                    <td>₹{g.limitPrice}</td>
                    <td style={{ color: g.status === "ACTIVE" ? "#1565c0" : "#2e7d32", fontWeight: 500 }}>
                      {g.status}
                    </td>
                    <td>
                      <button className="mini-btn red" onClick={() => handleDeleteGtt(g.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "baskets" && (
        <div>
          <h3 className="title">Basket Orders</h3>
          <form onSubmit={handleCreateBasket} className="kite-inline-form" style={{ marginBottom: "18px" }}>
            <input
              type="text"
              placeholder="New basket name (e.g. Banking Core)"
              value={newBasketName}
              onChange={(e) => setNewBasketName(e.target.value)}
              style={{ minWidth: "260px" }}
            />
            <button type="submit" className="mini-btn blue" style={{ padding: "8px 16px" }}>
              + New Basket
            </button>
          </form>

          <div style={{ display: "grid", gap: "16px" }}>
            {baskets.map((b) => {
              const estTotal = b.items.reduce((acc, i) => acc + i.price * i.qty, 0);
              return (
                <div key={b.id} style={{ border: "1px solid #e2e2e2", borderRadius: "6px", padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                    <div>
                      <strong style={{ fontSize: "1rem" }}>{b.name}</strong>
                      <div style={{ fontSize: "0.78rem", color: "#888" }}>
                        {b.items.length} orders • Est. Margin: ₹{estTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        className="mini-btn blue"
                        style={{ padding: "6px 14px" }}
                        onClick={() => handleExecuteBasket(b.id)}
                      >
                        Execute All
                      </button>
                      <button
                        className="mini-btn red"
                        onClick={async () => {
                          await api.delete(`/api/baskets/${b.id}`);
                          await loadSubData();
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {b.items.length > 0 && (
                    <table style={{ width: "100%", fontSize: "0.82rem", marginBottom: "12px" }}>
                      <tbody>
                        {b.items.map((item) => (
                          <tr key={item.id} style={{ borderBottom: "1px solid #f2f2f2" }}>
                            <td style={{ padding: "6px 0" }}>
                              <span className={`badge-mode ${item.mode === "BUY" ? "buy-badge" : "sell-badge"}`}>
                                {item.mode}
                              </span>{" "}
                              <strong>{item.symbol}</strong>
                            </td>
                            <td>{item.product}</td>
                            <td>Qty: {item.qty}</td>
                            <td>₹{Number(item.price).toFixed(2)}</td>
                            <td style={{ textAlign: "right" }}>
                              <button
                                className="mini-btn red"
                                onClick={async () => {
                                  await api.delete(`/api/baskets/${b.id}/items/${item.id}`);
                                  await loadSubData();
                                }}
                              >
                                &times;
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                    <select
                      value={basketItemForm.symbol}
                      onChange={(e) => setBasketItemForm({ ...basketItemForm, symbol: e.target.value })}
                      style={{ padding: "5px 8px", fontSize: "0.8rem" }}
                    >
                      {quotes.map((q) => (
                        <option key={q.symbol} value={q.symbol}>
                          {q.symbol}
                        </option>
                      ))}
                    </select>
                    <select
                      value={basketItemForm.mode}
                      onChange={(e) => setBasketItemForm({ ...basketItemForm, mode: e.target.value })}
                      style={{ padding: "5px 8px", fontSize: "0.8rem" }}
                    >
                      <option value="BUY">BUY</option>
                      <option value="SELL">SELL</option>
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={basketItemForm.qty}
                      onChange={(e) => setBasketItemForm({ ...basketItemForm, qty: e.target.value })}
                      style={{ width: "70px", padding: "5px 8px", fontSize: "0.8rem" }}
                    />
                    <button className="mini-btn green" onClick={() => handleAddBasketItem(b.id)}>
                      + Add Stock
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "sip" && (
        <div>
          <h3 className="title">Stock SIPs</h3>
          <form onSubmit={handleCreateSip} className="kite-inline-form" style={{ marginBottom: "16px" }}>
            <select
              value={sipForm.symbol}
              onChange={(e) => setSipForm({ ...sipForm, symbol: e.target.value })}
            >
              {quotes.map((q) => (
                <option key={q.symbol} value={q.symbol}>
                  {q.symbol} (₹{q.price})
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              value={sipForm.qty}
              onChange={(e) => setSipForm({ ...sipForm, qty: e.target.value })}
              placeholder="Qty"
            />
            <select
              value={sipForm.frequency}
              onChange={(e) => setSipForm({ ...sipForm, frequency: e.target.value })}
            >
              <option>Monthly (5th)</option>
              <option>Monthly (15th)</option>
              <option>Weekly (Monday)</option>
            </select>
            <button type="submit" className="mini-btn blue" style={{ padding: "8px 16px" }}>
              + Create Stock SIP
            </button>
          </form>

          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Stock</th>
                  <th>Qty.</th>
                  <th>Schedule</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sips.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.symbol}</td>
                    <td>{s.qty}</td>
                    <td>{s.frequency}</td>
                    <td style={{ color: s.status === "ACTIVE" ? "#2e7d32" : "#ef6c00", fontWeight: 500 }}>
                      {s.status}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                        <button
                          className="mini-btn blue"
                          onClick={() => openBuyWindow(s.symbol, "BUY", s.qty, "CNC")}
                        >
                          Buy Now
                        </button>
                        <button
                          className="mini-btn"
                          onClick={async () => {
                            await api.patch(`/api/sips/${s.id}/toggle`);
                            await loadSubData();
                          }}
                        >
                          {s.status === "ACTIVE" ? "Pause" : "Resume"}
                        </button>
                        <button
                          className="mini-btn red"
                          onClick={async () => {
                            await api.delete(`/api/sips/${s.id}`);
                            await loadSubData();
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editingOrder && (
        <div className="kite-modal-backdrop" onClick={() => setEditingOrder(null)}>
          <div className="kite-modal" style={{ maxWidth: "380px" }} onClick={(e) => e.stopPropagation()}>
            <div className="kite-modal-header">
              <h5 style={{ margin: 0 }}>Modify {editingOrder.name}</h5>
              <button className="kite-close-btn" onClick={() => setEditingOrder(null)}>&times;</button>
            </div>
            <form onSubmit={handleSaveModify} className="kite-modal-body">
              <div className="mb-3">
                <label className="form-label small fw-semibold">Quantity</label>
                <input
                  type="number"
                  min="1"
                  className="form-control form-control-sm"
                  value={editingOrder.qty}
                  onChange={(e) => setEditingOrder({ ...editingOrder, qty: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Limit Price (₹)</label>
                <input
                  type="number"
                  step="0.05"
                  className="form-control form-control-sm"
                  value={editingOrder.price}
                  onChange={(e) => setEditingOrder({ ...editingOrder, price: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm w-100">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
