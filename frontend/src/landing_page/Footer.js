import React from "react";
import { Link } from "react-router-dom";
import { DASHBOARD_URL } from "../config";

function Footer() {
  return (
    <footer style={{ backgroundColor: "rgb(250, 250, 250)" }}>
      <div className="container border-top mt-5">
        <div className="row mt-5">
          <div className="col-md-3 mb-4">
            <img src="/images/logo.svg" alt="Zerodha Logo" style={{ width: "55%" }} />
            <p className="text-muted small mt-3">
              &copy; 2010 - 2026, Zerodha Broking Ltd. All rights reserved.
            </p>
          </div>
          <div className="col-md-3 mb-4">
            <p className="fw-semibold">Company</p>
            <Link className="text-decoration-none text-muted d-block mb-2" to="/about">About</Link>
            <Link className="text-decoration-none text-muted d-block mb-2" to="/product">Products</Link>
            <Link className="text-decoration-none text-muted d-block mb-2" to="/pricing">Pricing</Link>
            <Link className="text-decoration-none text-muted d-block mb-2" to="/signup">Referral programme</Link>
            <Link className="text-decoration-none text-muted d-block mb-2" to="/about">Careers</Link>
          </div>
          <div className="col-md-3 mb-4">
            <p className="fw-semibold">Support</p>
            <Link className="text-decoration-none text-muted d-block mb-2" to="/support">Contact us</Link>
            <Link className="text-decoration-none text-muted d-block mb-2" to="/support">Support portal</Link>
            <Link className="text-decoration-none text-muted d-block mb-2" to="/pricing">List of charges</Link>
            <a className="text-decoration-none text-muted d-block mb-2" href={DASHBOARD_URL} target="_blank" rel="noopener noreferrer">Kite Web</a>
          </div>
          <div className="col-md-3 mb-4">
            <p className="fw-semibold">Account</p>
            <Link className="text-decoration-none text-muted d-block mb-2" to="/signup">Open an account</Link>
            <a className="text-decoration-none text-muted d-block mb-2" href={`${DASHBOARD_URL}/funds`} target="_blank" rel="noopener noreferrer">Fund transfer</a>
            <Link className="text-decoration-none text-muted d-block mb-2" to="/pricing">Brokerage calculator</Link>
          </div>
        </div>
        <div className="mt-4 text-muted" style={{ fontSize: "12px" }}>
          <p>
            Zerodha Broking Ltd.: Member of NSE &amp; BSE – SEBI Registration no.:
            INZ000031633 CDSL: Depository services through Zerodha Broking Ltd.
            – SEBI Registration no.: IN-DP-431-2019 Commodity Trading through
            Zerodha Commodities Pvt. Ltd. MCX: 46025 – SEBI Registration no.:
            INZ000038238 Registered Address: Zerodha Broking Ltd., #153/154,
            4th Cross, Dollars Colony, J.P Nagar 4th Phase, Bengaluru - 560078,
            Karnataka, India.
          </p>
          <p>
            Investments in securities market are subject to market risks; read
            all the related documents carefully before investing.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
