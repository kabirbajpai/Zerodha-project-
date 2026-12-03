import React, { useState, useEffect } from "react";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:3002";

const SUPPORT_CATEGORIES = [
  {
    title: "Account Opening",
    icon: "fa-plus-circle",
    links: [
      "Resident individual",
      "Minor account",
      "Non Resident Indian (NRI)",
      "Company, Partnership, HUF and LLP",
      "Glossary & Charges",
    ],
  },
  {
    title: "Your Zerodha Account",
    icon: "fa-user",
    links: [
      "Your Profile & KYC",
      "Account modification",
      "Client Master Report (CMR) and DP",
      "Nomination",
      "Transfer and conversion of securities",
    ],
  },
  {
    title: "Kite",
    icon: "fa-chart-line",
    links: [
      "IPO",
      "Trading FAQs",
      "Margin Trading Facility (MTF) and Margins",
      "Charts and orders",
      "Alerts and Nudges",
      "General",
    ],
  },
  {
    title: "Funds",
    icon: "fa-wallet",
    links: [
      "Add money",
      "Withdraw money",
      "Add bank accounts",
      "eMandates",
    ],
  },
  {
    title: "Console",
    icon: "fa-circle-notch",
    links: [
      "Portfolio & P&L",
      "Corporate actions",
      "Funds statement",
      "Reports & Tax P&L",
      "Profile & Segments",
    ],
  },
  {
    title: "Coin",
    icon: "fa-coins",
    links: [
      "Mutual funds",
      "National Pension Scheme (NPS)",
      "Features on Coin",
      "Payments and Orders",
      "General",
    ],
  },
];

function CreateTicket({ searchQuery = "", selectedTopic, setSelectedTopic, onTicketCreated }) {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Kite");
  const [description, setDescription] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (selectedTopic) {
      setCategory(selectedTopic.category || "General");
      setSubject(selectedTopic.subject || "");
      setStatusMsg("");
    }
  }, [selectedTopic]);

  const q = searchQuery.trim().toLowerCase();
  const filteredCategories = SUPPORT_CATEGORIES.map((cat) => ({
    ...cat,
    links: q
      ? cat.links.filter(
          (l) => l.toLowerCase().includes(q) || cat.title.toLowerCase().includes(q)
        )
      : cat.links,
  })).filter((cat) => cat.links.length > 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg("");
    try {
      const res = await fetch(`${API_BASE}/api/support/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, subject, description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create ticket");
      setStatusMsg(`Ticket ${data.id} created! Our team will respond shortly.`);
      setDescription("");
      if (onTicketCreated) onTicketCreated();
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" id="topics">
      <div className="row p-5 mt-3 mb-5">
        <h1 className="fs-3 text-muted mb-4">To create a ticket, select a relevant topic</h1>

        {filteredCategories.map((cat) => (
          <div className="col-md-4 p-4 mt-2 mb-2" key={cat.title}>
            <h4 className="fs-5 mb-3">
              <i className={`fa ${cat.icon} me-2`} aria-hidden="true"></i>
              {cat.title}
            </h4>
            {cat.links.map((linkText) => (
              <div key={linkText}>
                <a
                  href="#create-ticket-form"
                  style={{ textDecoration: "none", lineHeight: "2.3", color: "#387ed1" }}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedTopic({ category: cat.title, subject: linkText });
                    document.getElementById("create-ticket-form")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  {linkText}
                </a>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="row px-5 pb-5" id="create-ticket-form">
        <div className="col-lg-8 mx-auto">
          <div className="card border shadow-sm p-4 rounded-3">
            <h4 className="fw-semibold mb-3">Raise a Support Ticket</h4>
            {statusMsg && (
              <div className={`alert ${statusMsg.startsWith("Error") ? "alert-danger" : "alert-success"} py-2 small`}>
                {statusMsg}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Category</label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {SUPPORT_CATEGORIES.map((c) => (
                      <option key={c.title} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                    <option value="General">General</option>
                  </select>
                </div>
                <div className="col-md-8">
                  <label className="form-label small fw-semibold">Subject / Topic</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Briefly describe your issue"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Details</label>
                <textarea
                  rows="3"
                  className="form-control"
                  placeholder="Include order ID, stock symbol, or details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary"
                style={{ backgroundColor: "#387ed1", borderColor: "#387ed1" }}
              >
                {submitting ? "Submitting..." : "Submit Ticket"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateTicket;
