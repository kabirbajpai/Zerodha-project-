import React, { useState } from "react";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:3002";
const DASHBOARD_URL = process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001";

function Signup() {
  const [mode, setMode] = useState("signup"); // signup | login
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [authResult, setAuthResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? { name, mobile, email, password }
          : { identifier, password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }
      setAuthResult(data);
    } catch (err) {
      setError(err.message || "Could not connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row align-items-center justify-content-center my-4">
        <div className="col-md-6 text-center text-md-start mb-5 mb-md-0 px-4">
          <h1 className="fw-bold mb-3 display-6">
            Open a free demat &amp; trading account online
          </h1>
          <p className="lead text-muted mb-4">
            Start investing brokerage-free and join 1.5+ crore investors and traders across India.
          </p>

          <img
            src="/images/signup.png"
            alt="Zerodha Signup"
            className="img-fluid mb-4"
            style={{ maxHeight: "230px" }}
          />

          <div className="row g-3">
            <div className="col-sm-6">
              <div className="border rounded p-3 h-100 bg-light">
                <h5 className="fw-bold text-success mb-1">₹0</h5>
                <p className="text-muted small mb-0">Free equity delivery and direct mutual funds</p>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="border rounded p-3 h-100 bg-light">
                <h5 className="fw-bold text-primary mb-1">₹20</h5>
                <p className="text-muted small mb-0">Flat fee per order on Intraday and F&amp;O trades</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-5">
          <div className="card shadow-sm border-0 p-4 rounded-4">
            <div className="card-body">
              <div className="d-flex gap-2 mb-3">
                <button
                  type="button"
                  className={`btn btn-sm flex-fill ${mode === "signup" ? "btn-primary" : "btn-outline-secondary"}`}
                  style={mode === "signup" ? { backgroundColor: "#387ed1", borderColor: "#387ed1" } : {}}
                  onClick={() => { setMode("signup"); setError(""); setAuthResult(null); }}
                >
                  Open Account
                </button>
                <button
                  type="button"
                  className={`btn btn-sm flex-fill ${mode === "login" ? "btn-primary" : "btn-outline-secondary"}`}
                  style={mode === "login" ? { backgroundColor: "#387ed1", borderColor: "#387ed1" } : {}}
                  onClick={() => { setMode("login"); setError(""); setAuthResult(null); }}
                >
                  Login to Kite
                </button>
              </div>

              <h3 className="card-title fw-bold mb-1">
                {mode === "signup" ? "Signup now" : "Login to Kite"}
              </h3>
              <p className="text-muted small mb-3">
                {mode === "signup"
                  ? "Get instant ₹1,00,000 paper trading balance on Kite"
                  : "Sign in with your User ID (e.g. ZU2048) or Mobile"}
              </p>

              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              {authResult ? (
                <div className="alert alert-success text-center py-4" role="alert">
                  <h5 className="alert-heading fw-bold">
                    {mode === "signup" ? "Account Ready!" : "Welcome Back!"}
                  </h5>
                  <p className="mb-1">
                    <strong>{authResult.user.name}</strong>
                  </p>
                  <p className="small text-muted mb-3">
                    Kite User ID: <strong>{authResult.user.userId}</strong>
                  </p>
                  <a
                    href={`${DASHBOARD_URL}?token=${encodeURIComponent(authResult.token)}`}
                    className="btn btn-primary px-4 py-2"
                    style={{ backgroundColor: "#387ed1", borderColor: "#387ed1" }}
                  >
                    Launch Kite Trading Dashboard &rarr;
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  {mode === "signup" ? (
                    <>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Full Name</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Rahul Sharma"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Mobile Number</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light">+91</span>
                          <input
                            type="tel"
                            maxLength="10"
                            className="form-control"
                            placeholder="10 digit mobile number"
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            required
                          />
                        </div>
                      </div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Email (optional)</label>
                        <input
                          type="email"
                          className="form-control"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Password</label>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Create a password (min 4 chars)"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">User ID / Mobile / Email</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="ZU2048 or 9876543210"
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Password</label>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Demo password: demo123"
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
                    className="btn btn-primary btn-lg w-100 fs-6 fw-semibold py-2 mt-2"
                    style={{ backgroundColor: "#387ed1", borderColor: "#387ed1" }}
                  >
                    {loading ? "Please wait..." : mode === "signup" ? "Create Account & Continue" : "Login to Kite"}
                  </button>

                  <div className="text-center mt-3">
                    <a
                      href={DASHBOARD_URL}
                      className="btn btn-outline-secondary btn-sm"
                    >
                      Open Kite Demo Dashboard &rarr;
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
