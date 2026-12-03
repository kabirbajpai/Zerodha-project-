import React, { useState } from "react";

function Hero({ searchQuery, setSearchQuery, tickets = [], onOpenTicket }) {
  const [showTickets, setShowTickets] = useState(false);

  return (
    <section className="container-fluid" id="supportHero">
      <div className="p-5" id="supportWrapper">
        <h4>Support Portal</h4>
        <div className="d-flex gap-3 align-items-center">
          <button
            type="button"
            className="btn btn-sm btn-light"
            onClick={() => onOpenTicket({ category: "General", subject: "" })}
          >
            + Raise Ticket
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-light"
            onClick={() => setShowTickets(!showTickets)}
          >
            Track Tickets ({tickets.length})
          </button>
        </div>
      </div>

      <div className="row p-5 m-3">
        <div className="col-md-6 p-3">
          <h1 className="fs-3 mb-3">
            Search for an answer or browse help topics to create a ticket
          </h1>
          <input
            className="form-control mb-3"
            placeholder="Eg. how do I activate F&O, why is my order rejected..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="d-flex flex-wrap gap-3">
            <a
              href="#topics"
              onClick={(e) => {
                e.preventDefault();
                onOpenTicket({ category: "Account Opening", subject: "Track account opening" });
              }}
            >
              Track account opening
            </a>
            <a
              href="#topics"
              onClick={(e) => {
                e.preventDefault();
                onOpenTicket({ category: "Your Zerodha Account", subject: "Track segment activation" });
              }}
            >
              Track segment activation
            </a>
            <a
              href="#topics"
              onClick={(e) => {
                e.preventDefault();
                onOpenTicket({ category: "Trading & Markets", subject: "Intraday margins inquiry" });
              }}
            >
              Intraday margins
            </a>
            <a
              href="#topics"
              onClick={(e) => {
                e.preventDefault();
                onOpenTicket({ category: "Kite", subject: "Kite user manual" });
              }}
            >
              Kite user manual
            </a>
          </div>
        </div>

        <div className="col-md-6 p-3">
          {showTickets ? (
            <div className="bg-white text-dark p-3 rounded shadow-sm">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="mb-0">Your Recent Support Tickets</h5>
                <button className="btn-close" onClick={() => setShowTickets(false)}></button>
              </div>
              {tickets.length === 0 ? (
                <p className="text-muted small mb-0">No support tickets raised yet.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {tickets.map((t) => (
                    <li key={t.id} className="list-group-item px-0 py-2 small">
                      <div className="d-flex justify-content-between">
                        <strong>{t.subject}</strong>
                        <span className="badge bg-success">{t.status}</span>
                      </div>
                      <div className="text-muted">
                        {t.id} • {t.category}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <>
              <h1 className="fs-3">Featured</h1>
              <ol>
                <li className="mb-2">
                  <a
                    href="#topics"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenTicket({ category: "Trading & Markets", subject: "Current Takeovers and Delisting" });
                    }}
                  >
                    Current Takeovers and Delisting - December 2026
                  </a>
                </li>
                <li>
                  <a
                    href="#topics"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenTicket({ category: "Kite", subject: "Latest Intraday leverages - MIS & CO" });
                    }}
                  >
                    Latest Intraday leverages - MIS &amp; CO
                  </a>
                </li>
              </ol>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default Hero;
