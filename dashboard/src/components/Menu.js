import React, { useState, useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import GeneralContext from "./GeneralContext";
import { FRONTEND_URL } from "../api";

const Menu = () => {
  const location = useLocation();
  const { user, darkMode, toggleDarkMode, openAuthModal, switchToDemo } = useContext(GeneralContext);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const navItems = [
    { path: "/", label: "Dashboard" },
    { path: "/orders", label: "Orders" },
    { path: "/holdings", label: "Holdings" },
    { path: "/positions", label: "Positions" },
    { path: "/funds", label: "Funds" },
    { path: "/apps", label: "Apps" },
  ];

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "ZU";

  return (
    <div className="menu-container" style={{ position: "relative" }}>
      <Link to="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
        <img src="/logo.png" style={{ width: "36px" }} alt="Zerodha Kite Logo" />
      </Link>

      <div className="menus">
        <ul>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link style={{ textDecoration: "none" }} to={item.path}>
                  <p className={isActive ? "menu selected" : "menu"}>{item.label}</p>
                </Link>
              </li>
            );
          })}
        </ul>
        <hr />
        <div
          className="profile"
          onClick={() => setIsProfileDropdownOpen((prev) => !prev)}
          style={{ position: "relative" }}
        >
          <div className="avatar">{initials}</div>
          <p className="username" style={{ margin: 0 }}>
            {user?.userId || "ZU2048"}
          </p>
        </div>
      </div>

      {isProfileDropdownOpen && (
        <div
          className="profile-dropdown"
          style={{
            position: "absolute",
            top: "58px",
            right: "16px",
            width: "260px",
            background: darkMode ? "#1f242d" : "#fff",
            color: darkMode ? "#e4e7ec" : "#333",
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.14)",
            zIndex: 1100,
            padding: "14px",
            fontSize: "0.82rem",
          }}
        >
          <div style={{ borderBottom: "1px solid #eee", paddingBottom: "10px", marginBottom: "10px" }}>
            <div style={{ fontWeight: 600, fontSize: "0.92rem" }}>{user?.name || "Rahul Sharma"}</div>
            <div style={{ color: "#888", fontSize: "0.75rem" }}>
              {user?.userId || "ZU2048"} • {user?.email || "rahul@zerodha.demo"}
            </div>
            <div style={{ color: "#888", fontSize: "0.72rem", marginTop: "4px" }}>
              PAN: {user?.pan || "ABCPR4821K"} | Segments: {(user?.segments || ["NSE", "BSE", "NFO"]).join(", ")}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button
              type="button"
              onClick={() => {
                toggleDarkMode();
              }}
              className="profile-menu-btn"
            >
              <i className={`fa-solid ${darkMode ? "fa-sun" : "fa-moon"} me-2`}></i>
              {darkMode ? "Light Theme" : "Dark Theme"}
            </button>

            <Link
              to="/apps"
              onClick={() => setIsProfileDropdownOpen(false)}
              className="profile-menu-btn"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <i className="fa-solid fa-chart-pie me-2"></i> Console &amp; Coin
            </Link>

            <a
              href={FRONTEND_URL}
              className="profile-menu-btn"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <i className="fa-solid fa-house me-2"></i> Zerodha Home
            </a>

            <button
              type="button"
              onClick={() => {
                setIsProfileDropdownOpen(false);
                openAuthModal();
              }}
              className="profile-menu-btn"
            >
              <i className="fa-solid fa-user-gear me-2"></i> Switch / Login Account
            </button>

            <button
              type="button"
              onClick={() => {
                setIsProfileDropdownOpen(false);
                switchToDemo();
              }}
              className="profile-menu-btn"
              style={{ color: "#387ed1" }}
            >
              <i className="fa-solid fa-rotate me-2"></i> Reset to Demo (ZU2048)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;
