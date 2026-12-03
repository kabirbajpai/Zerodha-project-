import React from "react";
import { Link } from "react-router-dom";

function Universe() {
  const partners = [
    {
      logo: "/images/zerodhaFundhouse.png",
      desc: "Our asset management venture creating simple and transparent index funds.",
    },
    {
      logo: "/images/sensibullLogo.svg",
      desc: "Options trading platform that lets you create strategies, analyze positions, and examine data.",
    },
    {
      logo: "/images/goldenpiLogo.png",
      desc: "Investment research and fixed-income bonds platform.",
    },
    {
      logo: "/images/streakLogo.png",
      desc: "Systematic trading platform that allows you to create and backtest strategies without coding.",
    },
    {
      logo: "/images/smallcaseLogo.png",
      desc: "Thematic investing platform that helps you invest in diversified baskets of stocks on ETFs.",
    },
    {
      logo: "/images/dittoLogo.png",
      desc: "Personalized advice on life and health insurance. No spam and no mis-selling.",
    },
  ];

  return (
    <div className="container mt-5">
      <div className="row text-center">
        <h1>The Zerodha Universe</h1>
        <p className="text-muted">
          Extend your trading and investment experience even further with our
          partner platforms
        </p>

        {partners.map((p, idx) => (
          <div className="col-md-4 p-4 mt-4" key={idx}>
            <img
              src={p.logo}
              alt="Zerodha Partner"
              style={{ height: "48px", objectFit: "contain", marginBottom: "14px" }}
            />
            <p className="text-muted small px-3">{p.desc}</p>
          </div>
        ))}

        <div className="col-12 mt-4">
          <Link
            to="/signup"
            className="p-2 btn btn-primary fs-5 mb-5"
            style={{ width: "220px", margin: "0 auto", backgroundColor: "#387ed1", borderColor: "#387ed1" }}
          >
            Signup Now
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Universe;
