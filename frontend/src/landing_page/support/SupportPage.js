import React, { useState, useEffect } from "react";
import Hero from "./Hero";
import CreateTicket from "./CreateTicket";
import { API_BASE } from "../../config";

function SupportPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [tickets, setTickets] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);

  const loadTickets = () => {
    fetch(`${API_BASE}/api/support/tickets`)
      .then((r) => r.json())
      .then((data) => Array.isArray(data) && setTickets(data))
      .catch(() => {});
  };

  useEffect(() => {
    loadTickets();
  }, []);

  return (
    <>
      <Hero
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        tickets={tickets}
        onOpenTicket={(topic) => setSelectedTopic(topic)}
      />
      <CreateTicket
        searchQuery={searchQuery}
        selectedTopic={selectedTopic}
        setSelectedTopic={setSelectedTopic}
        onTicketCreated={loadTickets}
      />
    </>
  );
}

export default SupportPage;
