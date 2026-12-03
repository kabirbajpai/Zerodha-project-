import React, { useState } from "react";
import api from "../api";

const AuthModal = ({ onClose, onSuccess, onDemo, currentUser }) => {
  const [tab, setTab] = useState("login"); // login | signup
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (tab === "login") {
        const res = await api.post("/api/auth/login", { identifier, password });
        onSuccess(res.data);
      } else {
        const res = await api.post("/api/auth/signup", { name, mobile, email, password });
        onSuccess(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="kite-modal-backdrop" onClick={onClose}>
      <div className="kite-modal" style={{ maxWidth: "420px" }} onClick={(e) => e.stopPropagation()}>
        <div className="kite-modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img src="/logo.png" alt="Kite" style={{ width: "26px" }} />
            <h5 style={{ margin: 0, fontWeight: 600 }}>Kite Account</h5>
          </div>
          <button className="kite-close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="kite-modal-body">
          {currentUser && (
            <div style={{ background: "#f4f7fb", padding: "10px 12px", borderRadius: "6px", marginBottom: "14px", fontSize: "0.82rem" }}>
              Active account: <strong>{currentUser.name}</strong> ({currentUser.userId})
            </div>
          )}

          <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
            <button
              type="button"
              className={`kite-tab-pill ${tab === "login" ? "active" : ""}`}
              onClick={() => { setTab("login"); setError(""); }}
            >
              Login to Kite
            </button>
            <button
              type="button"
              className={`kite-tab-pill ${tab === "signup" ? "active" : ""}`}
              onClick={() => { setTab("signup"); setError(""); }}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div style={{ background: "#ffebee", color: "#c62828", padding: "8px 12px", borderRadius: "4px", fontSize: "0.8rem", marginBottom: "12px" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {tab === "login" ? (
              <>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">User ID / Mobile / Email</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g. ZU2048 or 9876543210"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Password</label>
                  <input
                    type="password"
                    className="form-control form-control-sm"
                    placeholder="Demo password: demo123"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Full Name</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g. Priya Verma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Mobile Number</label>
                  <input
                    type="tel"
                    maxLength="10"
                    className="form-control form-control-sm"
                    placeholder="10 digit mobile"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Email</label>
                  <input
                    type="email"
                    className="form-control form-control-sm"
                    placeholder="priya@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Password</label>
                  <input
                    type="password"
                    className="form-control form-control-sm"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-100 btn-sm py-2 fw-semibold"
              style={{ background: "#ff5722", borderColor: "#ff5722", marginTop: "4px" }}
            >
              {loading ? "Please wait..." : tab === "login" ? "Login" : "Open Trading Account (₹1L Demo Cash)"}
            </button>
          </form>

          <hr style={{ margin: "14px 0" }} />
          <button
            type="button"
            onClick={onDemo}
            className="btn btn-outline-secondary btn-sm w-100"
            style={{ color: "#387ed1", borderColor: "#387ed1", background: "transparent" }}
          >
            Switch to Demo Account (ZU2048 • Rahul Sharma)
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
