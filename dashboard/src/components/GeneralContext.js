import React, { useState, useEffect, useCallback } from "react";
import api from "../api";
import BuyActionWindow from "./BuyActionWindow";
import StockChartModal from "./StockChartModal";
import AuthModal from "./AuthModal";

const GeneralContext = React.createContext({});

export const GeneralContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [indices, setIndices] = useState({
    NIFTY50: { name: "NIFTY 50", price: 24486.25, change: 124.15, percent: "+0.51%", isDown: false },
    SENSEX: { name: "SENSEX", price: 80845.6, change: 387.4, percent: "+0.48%", isDown: false },
  });
  const [quotes, setQuotes] = useState([]);
  const [watchlists, setWatchlists] = useState({ 1: [] });
  const [activeWatchlistTab, setActiveWatchlistTab] = useState(1);

  const [holdings, setHoldings] = useState([]);
  const [positions, setPositions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [fundsData, setFundsData] = useState({
    funds: {
      availableCash: 125430.5,
      openingBalance: 125430.5,
      usedMargin: 3757.3,
      payin: 25000,
      payout: 0,
      collateral: 0,
      commodityEnabled: false,
      commodityBalance: 0,
    },
    transactions: [],
  });

  const [liveMarket, setLiveMarket] = useState(true);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("kite_dark") === "true");

  // Order window state
  const [orderModal, setOrderModal] = useState({
    open: false,
    uid: "",
    mode: "BUY",
    defaultQty: 1,
    defaultProduct: "CNC",
  });

  // Chart / Analytics modal state
  const [chartSymbol, setChartSymbol] = useState(null);

  // Toast notifications
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3400 ? null : prev));
    }, 3500);
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("kite_dark", String(next));
      return next;
    });
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const [meRes, qRes, wlRes, hRes, pRes, oRes, fRes] = await Promise.all([
        api.get("/api/auth/me"),
        api.get("/api/market/quotes"),
        api.get("/api/watchlist"),
        api.get("/api/holdings"),
        api.get("/api/positions"),
        api.get("/api/orders"),
        api.get("/api/funds"),
      ]);
      if (meRes.data?.user) setUser(meRes.data.user);
      if (qRes.data?.indices) setIndices(qRes.data.indices);
      if (qRes.data?.quotes) setQuotes(qRes.data.quotes);
      if (wlRes.data) setWatchlists(wlRes.data);
      if (Array.isArray(hRes.data)) setHoldings(hRes.data);
      if (Array.isArray(pRes.data)) setPositions(pRes.data);
      if (Array.isArray(oRes.data)) setOrders(oRes.data);
      if (fRes.data?.funds) setFundsData(fRes.data);
    } catch (err) {
      console.warn("Dashboard sync warning:", err.message);
    }
  }, []);

  // Pick up token from URL query if redirected from frontend signup/login
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get("token");
    if (urlToken) {
      localStorage.setItem("zerodha_token", urlToken);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (!localStorage.getItem("zerodha_token")) {
      // Auto-authenticate demo user seamlessly
      api
        .get("/api/auth/demo")
        .then((res) => {
          if (res.data?.token) {
            localStorage.setItem("zerodha_token", res.data.token);
            setUser(res.data.user);
          }
        })
        .catch(() => {});
    }
    refreshAll();
  }, [refreshAll]);

  // Live market ticker polling
  useEffect(() => {
    if (!liveMarket) return;
    const timer = setInterval(async () => {
      try {
        const [qRes, wlRes, hRes, pRes, oRes, fRes] = await Promise.all([
          api.get("/api/market/quotes"),
          api.get("/api/watchlist"),
          api.get("/api/holdings"),
          api.get("/api/positions"),
          api.get("/api/orders"),
          api.get("/api/funds"),
        ]);
        if (qRes.data?.indices) setIndices(qRes.data.indices);
        if (qRes.data?.quotes) setQuotes(qRes.data.quotes);
        if (wlRes.data) setWatchlists(wlRes.data);
        if (Array.isArray(hRes.data)) setHoldings(hRes.data);
        if (Array.isArray(pRes.data)) setPositions(pRes.data);
        if (Array.isArray(oRes.data)) setOrders(oRes.data);
        if (fRes.data?.funds) setFundsData(fRes.data);
      } catch {
        // Ignore transient network hiccups
      }
    }, 3500);
    return () => clearInterval(timer);
  }, [liveMarket]);

  useEffect(() => {
    document.body.classList.toggle("kite-dark", darkMode);
  }, [darkMode]);

  const openBuyWindow = (uid, mode = "BUY", defaultQty = 1, defaultProduct = "CNC") => {
    setOrderModal({
      open: true,
      uid,
      mode: mode.toUpperCase(),
      defaultQty,
      defaultProduct,
    });
  };

  const openSellWindow = (uid, defaultQty = 1, defaultProduct = "CNC") => {
    openBuyWindow(uid, "SELL", defaultQty, defaultProduct);
  };

  const closeBuyWindow = () => {
    setOrderModal((prev) => ({ ...prev, open: false }));
  };

  const openChartModal = (symbol) => setChartSymbol(symbol);
  const closeChartModal = () => setChartSymbol(null);

  const handleAuthSuccess = (authData) => {
    if (authData?.token) {
      localStorage.setItem("zerodha_token", authData.token);
      setUser(authData.user);
      setIsAuthModalOpen(false);
      showToast(`Signed in as ${authData.user.name} (${authData.user.userId})`);
      refreshAll();
    }
  };

  const switchToDemo = async () => {
    try {
      const res = await api.get("/api/auth/demo");
      handleAuthSuccess(res.data);
    } catch (err) {
      showToast("Failed to load demo account", "error");
    }
  };

  return (
    <GeneralContext.Provider
      value={{
        user,
        indices,
        quotes,
        watchlists,
        setWatchlists,
        activeWatchlistTab,
        setActiveWatchlistTab,
        holdings,
        positions,
        orders,
        fundsData,
        liveMarket,
        setLiveMarket,
        darkMode,
        toggleDarkMode,
        refreshAll,
        showToast,
        openBuyWindow,
        openSellWindow,
        closeBuyWindow,
        openChartModal,
        closeChartModal,
        openAuthModal: () => setIsAuthModalOpen(true),
        switchToDemo,
      }}
    >
      {children}

      {orderModal.open && (
        <BuyActionWindow
          uid={orderModal.uid}
          initialMode={orderModal.mode}
          defaultQty={orderModal.defaultQty}
          defaultProduct={orderModal.defaultProduct}
        />
      )}

      {chartSymbol && <StockChartModal symbol={chartSymbol} onClose={closeChartModal} />}

      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
          onDemo={switchToDemo}
          currentUser={user}
        />
      )}

      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 9999,
            backgroundColor: toast.type === "error" ? "#d32f2f" : "#2e7d32",
            color: "#fff",
            padding: "12px 18px",
            borderRadius: "6px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.22)",
            fontSize: "0.875rem",
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <i className={`fa-solid ${toast.type === "error" ? "fa-circle-exclamation" : "fa-circle-check"}`}></i>
          <span>{toast.message}</span>
        </div>
      )}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
