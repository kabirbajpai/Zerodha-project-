const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

const {
  marketIndices,
  tickMarket,
  getQuote,
  getAllQuotes,
  getMarketDepth,
  getPriceHistory,
  calculateBrokerageAndCharges,
} = require("./data/marketSeed");
const store = require("./services/store");

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;

const app = express();
let isDbConnected = false;

app.use(cors());
app.use(bodyParser.json());

// Periodic live market simulation every 3 seconds
setInterval(() => {
  tickMarket();
}, 3000);

// Health check
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Zerodha Clone Backend API is running",
    databaseConnected: isDbConnected,
  });
});

// ======================== AUTH ========================
app.post("/api/auth/signup", async (req, res) => {
  try {
    const result = await store.signupUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const result = await store.loginUser(req.body);
    res.json(result);
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
});

app.get("/api/auth/demo", (req, res) => {
  res.json(store.getDemoAuth());
});

app.get("/api/auth/me", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json({ user: store.getUserProfile(userId) });
});

// ======================== MARKET DATA ========================
app.get("/api/market/quotes", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  if (req.query.tick === "true") {
    tickMarket();
  }
  await store.evaluateMarketTriggers(userId);
  res.json({
    indices: marketIndices,
    quotes: getAllQuotes(),
  });
});

app.get("/api/market/instruments", (req, res) => {
  const q = (req.query.q || "").trim().toLowerCase();
  const list = getAllQuotes();
  const filtered = q
    ? list.filter(
        (item) =>
          item.symbol.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.exchange.toLowerCase().includes(q)
      )
    : list;
  res.json(filtered);
});

app.get("/api/market/depth/:symbol", (req, res) => {
  const depth = getMarketDepth(decodeURIComponent(req.params.symbol).toUpperCase());
  if (!depth) return res.status(404).json({ error: "Instrument not found" });
  res.json(depth);
});

app.get("/api/market/history/:symbol", (req, res) => {
  const range = req.query.range || "1M";
  const hist = getPriceHistory(decodeURIComponent(req.params.symbol).toUpperCase(), range);
  res.json(hist);
});

app.post("/api/market/brokerage", (req, res) => {
  res.json(calculateBrokerageAndCharges(req.body || {}));
});

// ======================== WATCHLISTS ========================
app.get("/api/watchlist", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(store.getWatchlists(userId));
});

app.post("/api/watchlist/add", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const { tab = 1, symbol } = req.body;
    const watchlists = await store.addToWatchlist(userId, tab, symbol);
    res.json(watchlists);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/watchlist/:tab/:symbol", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const watchlists = await store.removeFromWatchlist(
      userId,
      req.params.tab,
      decodeURIComponent(req.params.symbol)
    );
    res.json(watchlists);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ======================== PORTFOLIO (HOLDINGS & POSITIONS) ========================
app.get("/allHoldings", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(await store.getHoldings(userId));
});

app.get("/api/holdings", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(await store.getHoldings(userId));
});

app.get("/allPositions", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(await store.getPositions(userId));
});

app.get("/api/positions", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(await store.getPositions(userId));
});

app.post("/api/positions/exit", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const { name, product } = req.body;
    const order = await store.exitPosition(userId, name, product);
    res.json({ success: true, order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/positions/exit-all", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const positions = [...(await store.getPositions(userId))];
    const orders = [];
    for (const p of positions) {
      orders.push(await store.exitPosition(userId, p.name, p.product));
    }
    res.json({ success: true, orders });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/positions/convert", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const { name, product } = req.body;
    const updated = await store.convertPosition(userId, name, product);
    res.json({ success: true, position: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ======================== ORDERS ========================
app.get("/allOrders", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(await store.getOrders(userId));
});

app.get("/api/orders", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(await store.getOrders(userId));
});

app.post("/newOrder", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const order = await store.placeOrder(userId, req.body);
    res.status(201).json({
      success: true,
      message: order.statusMessage || "Order placed successfully!",
      order,
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.post("/api/orders/place", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const order = await store.placeOrder(userId, req.body);
    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.patch("/api/orders/:id", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const order = await store.modifyOrder(userId, req.params.id, req.body);
    res.json({ success: true, order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/orders/:id/execute", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const order = await store.executeOrderNow(userId, req.params.id);
    res.json({ success: true, order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/orders/:id", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const order = await store.cancelOrder(userId, req.params.id);
    res.json({ success: true, order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ======================== GTT, BASKETS, SIPS ========================
app.get("/api/gtt", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(store.getGtts(userId));
});

app.post("/api/gtt", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const gtt = await store.createGtt(userId, req.body);
    res.status(201).json(gtt);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/gtt/:id", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(await store.deleteGtt(userId, req.params.id));
});

app.get("/api/baskets", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(store.getBaskets(userId));
});

app.post("/api/baskets", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const basket = await store.createBasket(userId, req.body);
    res.status(201).json(basket);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/baskets/:id/items", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const basket = await store.addBasketItem(userId, req.params.id, req.body);
    res.json(basket);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/baskets/:id/items/:itemId", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const basket = await store.removeBasketItem(userId, req.params.id, req.params.itemId);
    res.json(basket);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/baskets/:id/execute", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const results = await store.executeBasket(userId, req.params.id);
    res.json({ success: true, results });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/baskets/:id", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(await store.deleteBasket(userId, req.params.id));
});

app.get("/api/sips", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(store.getSips(userId));
});

app.post("/api/sips", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const sip = await store.createSip(userId, req.body);
    res.status(201).json(sip);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch("/api/sips/:id/toggle", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const sip = await store.toggleSip(userId, req.params.id);
    res.json(sip);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/sips/:id", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(await store.deleteSip(userId, req.params.id));
});

// ======================== FUNDS ========================
app.get("/api/funds", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(store.getFunds(userId));
});

app.post("/api/funds/add", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    res.json(await store.addFunds(userId, req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/funds/withdraw", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    res.json(await store.withdrawFunds(userId, req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/funds/activate-commodity", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    res.json(await store.activateCommodity(userId));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ======================== COIN (MF), IPOS, CONSOLE, SUPPORT ========================
app.get("/api/coin/funds", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(store.getCoinData(userId));
});

app.post("/api/coin/invest", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    res.json(await store.investCoinFund(userId, req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/ipos", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(store.getIpos(userId));
});

app.post("/api/ipos/apply", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    res.json(await store.applyIpo(userId, req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/console/pnl", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(await store.getConsoleReport(userId));
});

app.get("/api/support/tickets", async (req, res) => {
  const userId = await store.resolveUserIdFromReq(req);
  res.json(store.getSupportTickets(userId));
});

app.post("/api/support/tickets", async (req, res) => {
  try {
    const userId = await store.resolveUserIdFromReq(req);
    const ticket = await store.createSupportTicket(userId, req.body);
    res.status(201).json(ticket);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);

  if (uri && !uri.includes("username:password")) {
    mongoose
      .connect(uri, { serverSelectionTimeoutMS: 5000 })
      .then(async () => {
        isDbConnected = true;
        store.setDbConnected(true);
        console.log("MongoDB connected successfully!");
        await store.seedDatabaseIfNeeded();
      })
      .catch((err) => {
        console.warn("MongoDB connection warning:", err.message);
        console.warn("Running in in-memory fallback mode.");
      });
  } else {
    console.log("Notice: MONGO_URL not configured. Running with in-memory storage.");
  }
});
