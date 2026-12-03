const crypto = require("crypto");
const { HoldingsModel } = require("../model/HoldingsModel");
const { PositionsModel } = require("../model/PositionsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { UserModel } = require("../model/UserModel");
const { AccountStateModel } = require("../model/AccountStateModel");
const {
  defaultHoldings,
  defaultPositions,
  defaultWatchlists,
  coinMutualFunds,
  ipoCatalog,
  getQuote,
  getAllQuotes,
  calculateBrokerageAndCharges,
} = require("../data/marketSeed");

const TOKEN_SECRET = process.env.JWT_SECRET || "zerodha-kite-clone-secret-2026";
const DEMO_USER_ID = "ZU2048";

let dbConnected = false;

// In-memory store (always active as cache/fallback)
const memUsers = new Map();
const memHoldings = new Map(); // userId -> array
const memPositions = new Map(); // userId -> array
const memOrders = new Map(); // userId -> array
const memStates = new Map(); // userId -> state obj

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, hash) {
  const computed = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(computed, "hex"), Buffer.from(hash, "hex"));
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString("base64url");
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", TOKEN_SECRET).update(data).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function cloneDefaultWatchlists() {
  return JSON.parse(JSON.stringify(defaultWatchlists));
}

function createInitialAccountState(isDemo = false) {
  return {
    funds: {
      availableCash: isDemo ? 125430.5 : 100000.0,
      openingBalance: isDemo ? 125430.5 : 100000.0,
      usedMargin: isDemo ? 3757.3 : 0.0,
      payin: isDemo ? 25000.0 : 0.0,
      payout: 0.0,
      collateral: 0.0,
      commodityEnabled: false,
      commodityBalance: 0.0,
    },
    transactions: isDemo
      ? [
          {
            id: "TXN-1001",
            type: "PAYIN",
            method: "UPI (rahul@okaxis)",
            amount: 25000,
            status: "SUCCESS",
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
        ]
      : [],
    watchlists: cloneDefaultWatchlists(),
    gtts: isDemo
      ? [
          {
            id: "GTT-101",
            symbol: "INFY",
            exchange: "NSE",
            mode: "BUY",
            triggerType: "SINGLE",
            triggerPrice: 1510.0,
            limitPrice: 1512.0,
            qty: 5,
            product: "CNC",
            status: "ACTIVE",
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ]
      : [],
    baskets: isDemo
      ? [
          {
            id: "BSK-101",
            name: "IT Bluechip SIP Basket",
            createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
            items: [
              { id: "BI-1", symbol: "INFY", exchange: "NSE", mode: "BUY", product: "CNC", orderType: "MARKET", qty: 2, price: 1555.45 },
              { id: "BI-2", symbol: "TCS", exchange: "NSE", mode: "BUY", product: "CNC", orderType: "MARKET", qty: 1, price: 3194.8 },
              { id: "BI-3", symbol: "WIPRO", exchange: "NSE", mode: "BUY", product: "CNC", orderType: "MARKET", qty: 5, price: 577.75 },
            ],
          },
        ]
      : [],
    sips: isDemo
      ? [
          {
            id: "SIP-101",
            name: "Monthly Nifty & IT Stocks",
            symbol: "TCS",
            qty: 1,
            frequency: "Monthly (5th)",
            status: "ACTIVE",
            nextExecution: "05 Jan 2027",
          },
        ]
      : [],
    mfInvestments: isDemo
      ? [
          {
            id: "MFI-101",
            fundId: "mf-ppfas",
            fundName: "Parag Parikh Flexi Cap Fund",
            type: "SIP",
            investedAmount: 15000,
            units: 177.263,
            avgNav: 84.62,
            sipDay: 10,
            status: "ACTIVE",
            createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
          },
        ]
      : [],
    ipoApplications: [],
    supportTickets: [],
  };
}

function ensureUserMemory(userId) {
  if (!memUsers.has(userId)) {
    const { salt, hash } = hashPassword("demo123");
    memUsers.set(userId, {
      userId: DEMO_USER_ID,
      name: "Rahul Sharma",
      mobile: "9876543210",
      email: "rahul.sharma@zerodha.demo",
      pan: "ABCPR4821K",
      dematId: "1208160048291034",
      segments: ["NSE", "BSE", "NFO"],
      commodityEnabled: false,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    });
  }
  if (!memHoldings.has(userId)) {
    memHoldings.set(
      userId,
      userId === DEMO_USER_ID ? defaultHoldings.map((h, idx) => ({ ...h, _id: `H-${idx + 1}`, userId })) : []
    );
  }
  if (!memPositions.has(userId)) {
    memPositions.set(
      userId,
      userId === DEMO_USER_ID ? defaultPositions.map((p, idx) => ({ ...p, _id: `P-${idx + 1}`, userId })) : []
    );
  }
  if (!memOrders.has(userId)) {
    memOrders.set(
      userId,
      userId === DEMO_USER_ID
        ? [
            {
              _id: "ORD-1001",
              userId,
              name: "INFY",
              exchange: "NSE",
              qty: 1,
              price: 1555.45,
              triggerPrice: 0,
              mode: "BUY",
              product: "CNC",
              orderType: "MARKET",
              validity: "DAY",
              status: "EXECUTED",
              charges: 1.85,
              realizedPnL: 0,
              statusMessage: "Executed at market",
              createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
              executedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
            },
            {
              _id: "ORD-1002",
              userId,
              name: "RELIANCE",
              exchange: "NSE",
              qty: 1,
              price: 2112.4,
              triggerPrice: 0,
              mode: "BUY",
              product: "CNC",
              orderType: "MARKET",
              validity: "DAY",
              status: "EXECUTED",
              charges: 2.52,
              realizedPnL: 0,
              statusMessage: "Executed at market",
              createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
              executedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
            },
          ]
        : []
    );
  }
  if (!memStates.has(userId)) {
    memStates.set(userId, createInitialAccountState(userId === DEMO_USER_ID));
  }
}

// Seed default demo user in memory immediately
ensureUserMemory(DEMO_USER_ID);

function setDbConnected(connected) {
  dbConnected = connected;
}

async function seedDatabaseIfNeeded() {
  if (!dbConnected) return;
  try {
    let demoUser = await UserModel.findOne({ userId: DEMO_USER_ID });
    if (!demoUser) {
      const u = memUsers.get(DEMO_USER_ID);
      await UserModel.create(u);
    }

    const existingHoldings = await HoldingsModel.countDocuments({ $or: [{ userId: DEMO_USER_ID }, { userId: { $exists: false } }] });
    if (existingHoldings === 0) {
      await HoldingsModel.insertMany(defaultHoldings.map((h) => ({ ...h, userId: DEMO_USER_ID })));
    } else {
      await HoldingsModel.updateMany({ userId: { $exists: false } }, { $set: { userId: DEMO_USER_ID } });
    }

    const existingPositions = await PositionsModel.countDocuments({ $or: [{ userId: DEMO_USER_ID }, { userId: { $exists: false } }] });
    if (existingPositions === 0) {
      await PositionsModel.insertMany(defaultPositions.map((p) => ({ ...p, userId: DEMO_USER_ID })));
    } else {
      await PositionsModel.updateMany({ userId: { $exists: false } }, { $set: { userId: DEMO_USER_ID } });
    }

    const existingState = await AccountStateModel.findOne({ userId: DEMO_USER_ID });
    if (!existingState) {
      await AccountStateModel.create({ userId: DEMO_USER_ID, ...memStates.get(DEMO_USER_ID) });
    }

    await loadUserIntoMemory(DEMO_USER_ID);
  } catch (err) {
    console.error("DB seed warning:", err.message);
  }
}

async function loadUserIntoMemory(userId) {
  ensureUserMemory(userId);
  if (!dbConnected) return;
  try {
    const userDoc = await UserModel.findOne({ userId }).lean();
    if (userDoc) memUsers.set(userId, userDoc);

    const hDocs = await HoldingsModel.find({ userId }).lean();
    if (hDocs.length > 0 || userId !== DEMO_USER_ID) {
      memHoldings.set(userId, hDocs.map((d) => ({ ...d, _id: String(d._id) })));
    }

    const pDocs = await PositionsModel.find({ userId }).lean();
    if (pDocs.length > 0 || userId !== DEMO_USER_ID) {
      memPositions.set(userId, pDocs.map((d) => ({ ...d, _id: String(d._id) })));
    }

    const oDocs = await OrdersModel.find({ userId }).lean();
    if (oDocs.length > 0 || userId !== DEMO_USER_ID) {
      memOrders.set(userId, oDocs.map((d) => ({ ...d, _id: String(d._id) })));
    }

    const sDoc = await AccountStateModel.findOne({ userId }).lean();
    if (sDoc) {
      memStates.set(userId, {
        funds: sDoc.funds || createInitialAccountState(false).funds,
        transactions: sDoc.transactions || [],
        watchlists: sDoc.watchlists && Object.keys(sDoc.watchlists).length ? sDoc.watchlists : cloneDefaultWatchlists(),
        gtts: sDoc.gtts || [],
        baskets: sDoc.baskets || [],
        sips: sDoc.sips || [],
        mfInvestments: sDoc.mfInvestments || [],
        ipoApplications: sDoc.ipoApplications || [],
        supportTickets: sDoc.supportTickets || [],
      });
    }
  } catch (err) {
    console.warn("loadUserIntoMemory fallback:", err.message);
  }
}

async function persistState(userId) {
  if (!dbConnected) return;
  try {
    const state = memStates.get(userId);
    if (!state) return;
    await AccountStateModel.findOneAndUpdate(
      { userId },
      { userId, ...state },
      { upsert: true, new: true }
    );
  } catch (err) {
    console.warn("persistState warning:", err.message);
  }
}

async function syncHoldingsDb(userId) {
  if (!dbConnected) return;
  try {
    const list = memHoldings.get(userId) || [];
    await HoldingsModel.deleteMany({ userId });
    if (list.length > 0) {
      await HoldingsModel.insertMany(
        list.map(({ _id, ...rest }) => ({ ...rest, userId }))
      );
    }
  } catch (err) {
    console.warn("syncHoldingsDb warning:", err.message);
  }
}

async function syncPositionsDb(userId) {
  if (!dbConnected) return;
  try {
    const list = memPositions.get(userId) || [];
    await PositionsModel.deleteMany({ userId });
    if (list.length > 0) {
      await PositionsModel.insertMany(
        list.map(({ _id, ...rest }) => ({ ...rest, userId }))
      );
    }
  } catch (err) {
    console.warn("syncPositionsDb warning:", err.message);
  }
}

async function syncOrderDb(userId, order) {
  if (!dbConnected) return;
  try {
    const { _id, ...rest } = order;
    await OrdersModel.create({ ...rest, userId });
  } catch (err) {
    console.warn("syncOrderDb warning:", err.message);
  }
}

async function resolveUserIdFromReq(req) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : req.query.token || null;
  if (token) {
    const decoded = verifyToken(token);
    if (decoded && decoded.userId) {
      if (!memUsers.has(decoded.userId) && dbConnected) {
        await loadUserIntoMemory(decoded.userId);
      }
      if (memUsers.has(decoded.userId)) {
        return decoded.userId;
      }
    }
  }
  return DEMO_USER_ID;
}

function sanitizeUser(u) {
  if (!u) return null;
  const { passwordHash, passwordSalt, ...safe } = u;
  return safe;
}

// Auth services
async function signupUser({ name, mobile, email, password }) {
  const cleanName = (name || "").trim() || "Zerodha Trader";
  const cleanMobile = (mobile || "").trim();
  const cleanEmail = (email || "").trim().toLowerCase();
  const rawPassword = password && password.length >= 4 ? password : cleanMobile || "zerodha123";

  // Check if user exists by mobile or email
  for (const [, u] of memUsers.entries()) {
    if ((cleanMobile && u.mobile === cleanMobile) || (cleanEmail && u.email === cleanEmail)) {
      const token = signToken({ userId: u.userId });
      return { user: sanitizeUser(u), token, existing: true };
    }
  }

  if (dbConnected && (cleanMobile || cleanEmail)) {
    const query = [];
    if (cleanMobile) query.push({ mobile: cleanMobile });
    if (cleanEmail) query.push({ email: cleanEmail });
    if (query.length > 0) {
      const existing = await UserModel.findOne({ $or: query }).lean();
      if (existing) {
        await loadUserIntoMemory(existing.userId);
        const token = signToken({ userId: existing.userId });
        return { user: sanitizeUser(existing), token, existing: true };
      }
    }
  }

  const randomCode = Math.floor(1000 + Math.random() * 8999);
  const userId = `ZU${randomCode}`;
  const { salt, hash } = hashPassword(rawPassword);

  const newUser = {
    userId,
    name: cleanName,
    mobile: cleanMobile,
    email: cleanEmail || `${userId.toLowerCase()}@zerodha.demo`,
    pan: `ABC${cleanName.slice(0, 2).toUpperCase().padEnd(2, "X")}${randomCode}K`,
    dematId: `12081600${randomCode}9012`,
    segments: ["NSE", "BSE", "NFO"],
    commodityEnabled: false,
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: new Date().toISOString(),
  };

  memUsers.set(userId, newUser);
  memHoldings.set(userId, []);
  memPositions.set(userId, []);
  memOrders.set(userId, []);
  memStates.set(userId, createInitialAccountState(false));

  if (dbConnected) {
    try {
      await UserModel.create(newUser);
      await persistState(userId);
    } catch (err) {
      console.warn("signupUser DB save warning:", err.message);
    }
  }

  const token = signToken({ userId });
  return { user: sanitizeUser(newUser), token, existing: false };
}

async function loginUser({ identifier, password }) {
  const idClean = (identifier || "").trim();
  let found = null;

  for (const [, u] of memUsers.entries()) {
    if (
      u.userId.toLowerCase() === idClean.toLowerCase() ||
      (u.mobile && u.mobile === idClean) ||
      (u.email && u.email.toLowerCase() === idClean.toLowerCase())
    ) {
      found = u;
      break;
    }
  }

  if (!found && dbConnected) {
    found = await UserModel.findOne({
      $or: [
        { userId: idClean.toUpperCase() },
        { mobile: idClean },
        { email: idClean.toLowerCase() },
      ],
    }).lean();
    if (found) {
      await loadUserIntoMemory(found.userId);
    }
  }

  if (!found) {
    throw new Error("Account not found. Please check your User ID / Mobile or Sign up.");
  }

  if (!verifyPassword(password || "", found.passwordSalt, found.passwordHash)) {
    throw new Error("Invalid password.");
  }

  const token = signToken({ userId: found.userId });
  return { user: sanitizeUser(found), token };
}

function getDemoAuth() {
  ensureUserMemory(DEMO_USER_ID);
  const u = memUsers.get(DEMO_USER_ID);
  return { user: sanitizeUser(u), token: signToken({ userId: DEMO_USER_ID }) };
}

function getUserProfile(userId) {
  ensureUserMemory(userId);
  return sanitizeUser(memUsers.get(userId));
}

// Refresh live prices on holdings & positions, and check pending LIMIT/SL orders + GTT
async function evaluateMarketTriggers(userId = DEMO_USER_ID) {
  ensureUserMemory(userId);

  // Sync holdings prices with live market quotes
  const holdings = memHoldings.get(userId) || [];
  for (const h of holdings) {
    const q = getQuote(h.name);
    if (q) {
      h.price = q.price;
      const netPct = h.avg > 0 ? ((h.price - h.avg) / h.avg) * 100 : 0;
      h.net = `${netPct >= 0 ? "+" : ""}${netPct.toFixed(2)}%`;
      h.day = q.percent;
      h.isLoss = q.isDown;
    }
  }

  // Sync positions prices with live market quotes
  const positions = memPositions.get(userId) || [];
  for (const p of positions) {
    const q = getQuote(p.name);
    if (q) {
      p.price = q.price;
      const netPct = p.avg > 0 ? ((p.price - p.avg) / p.avg) * 100 : 0;
      p.net = `${netPct >= 0 ? "+" : ""}${netPct.toFixed(2)}%`;
      p.day = q.percent;
      p.isLoss = q.isDown;
    }
  }

  // Check OPEN orders (LIMIT / SL / SL-M)
  const orders = memOrders.get(userId) || [];
  for (const ord of orders) {
    if (ord.status !== "OPEN") continue;
    const q = getQuote(ord.name);
    if (!q) continue;

    let shouldExecute = false;
    let execPrice = q.price;

    if (ord.orderType === "LIMIT") {
      if (ord.mode === "BUY" && q.price <= ord.price) {
        shouldExecute = true;
        execPrice = Math.min(q.price, ord.price);
      } else if (ord.mode === "SELL" && q.price >= ord.price) {
        shouldExecute = true;
        execPrice = Math.max(q.price, ord.price);
      }
    } else if (ord.orderType === "SL" || ord.orderType === "SL-M") {
      if (ord.mode === "BUY" && q.price >= ord.triggerPrice) {
        shouldExecute = true;
        execPrice = ord.orderType === "SL" ? Math.min(q.price, ord.price || q.price) : q.price;
      } else if (ord.mode === "SELL" && q.price <= ord.triggerPrice) {
        shouldExecute = true;
        execPrice = ord.orderType === "SL" ? Math.max(q.price, ord.price || q.price) : q.price;
      }
    }

    if (shouldExecute) {
      await settleOrderExecution(userId, ord, execPrice, true);
    }
  }

  // Check ACTIVE GTT rules
  const state = memStates.get(userId);
  if (state && state.gtts.length > 0) {
    let changed = false;
    for (const gtt of state.gtts) {
      if (gtt.status !== "ACTIVE") continue;
      const q = getQuote(gtt.symbol);
      if (!q) continue;
      const hit =
        (gtt.mode === "BUY" && q.price <= gtt.triggerPrice) ||
        (gtt.mode === "SELL" && q.price >= gtt.triggerPrice);
      if (hit) {
        try {
          await placeOrder(userId, {
            name: gtt.symbol,
            exchange: gtt.exchange,
            qty: gtt.qty,
            price: gtt.limitPrice || q.price,
            mode: gtt.mode,
            product: gtt.product || "CNC",
            orderType: "LIMIT",
          });
          gtt.status = "TRIGGERED";
          gtt.triggeredAt = new Date().toISOString();
          changed = true;
        } catch (err) {
          gtt.status = "REJECTED";
          gtt.reason = err.message;
          changed = true;
        }
      }
    }
    if (changed) await persistState(userId);
  }
}

async function settleOrderExecution(userId, order, execPrice, wasReserved = false) {
  const state = memStates.get(userId);
  const holdings = memHoldings.get(userId);
  const positions = memPositions.get(userId);
  const q = getQuote(order.name);
  const segment = order.product === "CNC" ? "DELIVERY" : order.product === "NRML" ? "FUTURES" : "INTRADAY";
  const chargesInfo = calculateBrokerageAndCharges({
    segment,
    buyPrice: execPrice,
    sellPrice: execPrice,
    qty: order.qty,
    side: order.mode,
  });

  const grossValue = execPrice * order.qty;
  const leverage = order.product === "MIS" ? 0.2 : order.product === "NRML" ? 0.25 : 1.0;
  const marginNeeded = grossValue * leverage + chargesInfo.totalCharges;
  let realizedPnL = 0;

  if (order.mode === "BUY") {
    if (!wasReserved) {
      if (state.funds.availableCash < marginNeeded) {
        throw new Error(
          `Insufficient margin. Required ₹${marginNeeded.toFixed(2)}, Available ₹${state.funds.availableCash.toFixed(2)}`
        );
      }
      state.funds.availableCash = +(state.funds.availableCash - marginNeeded).toFixed(2);
      state.funds.usedMargin = +(state.funds.usedMargin + marginNeeded).toFixed(2);
    }

    if (order.product === "CNC") {
      const existing = holdings.find((h) => h.name === order.name);
      if (existing) {
        const totalQty = existing.qty + order.qty;
        const newAvg = (existing.avg * existing.qty + execPrice * order.qty) / totalQty;
        existing.qty = totalQty;
        existing.avg = +newAvg.toFixed(2);
        existing.price = q ? q.price : execPrice;
        const netPct = ((existing.price - existing.avg) / existing.avg) * 100;
        existing.net = `${netPct >= 0 ? "+" : ""}${netPct.toFixed(2)}%`;
      } else {
        holdings.push({
          _id: `H-${Date.now()}`,
          userId,
          name: order.name,
          qty: order.qty,
          avg: +execPrice.toFixed(2),
          price: q ? q.price : execPrice,
          net: "+0.00%",
          day: q ? q.percent : "+0.00%",
          isLoss: q ? q.isDown : false,
          sector: q ? q.sector : "Equity",
          exchange: order.exchange || (q ? q.exchange : "NSE"),
        });
      }
      await syncHoldingsDb(userId);
    } else {
      // MIS or NRML goes to Positions
      const existingPos = positions.find((p) => p.name === order.name && p.product === order.product);
      if (existingPos) {
        if (existingPos.qty < 0) {
          // Covering short position
          const coverQty = Math.min(Math.abs(existingPos.qty), order.qty);
          realizedPnL = +((existingPos.avg - execPrice) * coverQty).toFixed(2);
          const remaining = existingPos.qty + order.qty;
          if (remaining === 0) {
            positions.splice(positions.indexOf(existingPos), 1);
          } else {
            existingPos.qty = remaining;
            if (remaining > 0) existingPos.avg = +execPrice.toFixed(2);
          }
        } else {
          const totalQty = existingPos.qty + order.qty;
          existingPos.avg = +((existingPos.avg * existingPos.qty + execPrice * order.qty) / totalQty).toFixed(2);
          existingPos.qty = totalQty;
        }
      } else {
        positions.push({
          _id: `P-${Date.now()}`,
          userId,
          product: order.product,
          exchange: order.exchange || "NSE",
          name: order.name,
          qty: order.qty,
          avg: +execPrice.toFixed(2),
          price: q ? q.price : execPrice,
          net: "+0.00%",
          day: q ? q.percent : "+0.00%",
          isLoss: q ? q.isDown : false,
          realizedPnL: 0,
        });
      }
      await syncPositionsDb(userId);
    }
  } else {
    // SELL
    if (order.product === "CNC") {
      const existing = holdings.find((h) => h.name === order.name);
      if (!existing || existing.qty < order.qty) {
        throw new Error(
          `Insufficient CNC holdings for ${order.name}. Available: ${existing ? existing.qty : 0}, Requested: ${order.qty}`
        );
      }
      realizedPnL = +((execPrice - existing.avg) * order.qty).toFixed(2);
      existing.qty -= order.qty;
      if (existing.qty === 0) {
        holdings.splice(holdings.indexOf(existing), 1);
      }
      const credit = Math.max(0, grossValue - chargesInfo.totalCharges);
      state.funds.availableCash = +(state.funds.availableCash + credit).toFixed(2);
      state.funds.usedMargin = Math.max(0, +(state.funds.usedMargin - existing.avg * order.qty).toFixed(2));
      await syncHoldingsDb(userId);
    } else {
      // MIS / NRML Sell (either close long position or open short)
      const existingPos = positions.find((p) => p.name === order.name && p.product === order.product);
      if (existingPos && existingPos.qty > 0) {
        const closeQty = Math.min(existingPos.qty, order.qty);
        realizedPnL = +((execPrice - existingPos.avg) * closeQty).toFixed(2);
        const releasedMargin = existingPos.avg * closeQty * leverage;
        state.funds.usedMargin = Math.max(0, +(state.funds.usedMargin - releasedMargin).toFixed(2));
        state.funds.availableCash = +(state.funds.availableCash + releasedMargin + realizedPnL - chargesInfo.totalCharges).toFixed(2);
        existingPos.qty -= order.qty;
        if (existingPos.qty === 0) {
          positions.splice(positions.indexOf(existingPos), 1);
        } else if (existingPos.qty < 0) {
          existingPos.avg = +execPrice.toFixed(2);
        }
      } else {
        // Short sell intraday
        if (!wasReserved && state.funds.availableCash < marginNeeded) {
          throw new Error(`Insufficient margin for MIS short sell. Required ₹${marginNeeded.toFixed(2)}`);
        }
        if (!wasReserved) {
          state.funds.availableCash = +(state.funds.availableCash - marginNeeded).toFixed(2);
          state.funds.usedMargin = +(state.funds.usedMargin + marginNeeded).toFixed(2);
        }
        if (existingPos) {
          const absTotal = Math.abs(existingPos.qty) + order.qty;
          existingPos.avg = +((existingPos.avg * Math.abs(existingPos.qty) + execPrice * order.qty) / absTotal).toFixed(2);
          existingPos.qty = -absTotal;
        } else {
          positions.push({
            _id: `P-${Date.now()}`,
            userId,
            product: order.product,
            exchange: order.exchange || "NSE",
            name: order.name,
            qty: -order.qty,
            avg: +execPrice.toFixed(2),
            price: q ? q.price : execPrice,
            net: "+0.00%",
            day: q ? q.percent : "+0.00%",
            isLoss: q ? q.isDown : false,
            realizedPnL: 0,
          });
        }
      }
      await syncPositionsDb(userId);
    }
  }

  order.price = +execPrice.toFixed(2);
  order.status = "EXECUTED";
  order.charges = chargesInfo.totalCharges;
  order.realizedPnL = realizedPnL;
  order.statusMessage = `Executed @ ₹${execPrice.toFixed(2)}`;
  order.executedAt = new Date().toISOString();

  await persistState(userId);
}

async function placeOrder(userId, payload) {
  ensureUserMemory(userId);
  const symbol = (payload.name || "").trim().toUpperCase();
  const qty = Math.floor(Number(payload.qty));
  const mode = (payload.mode || "BUY").toUpperCase();
  const product = (payload.product || "CNC").toUpperCase();
  const orderType = (payload.orderType || "MARKET").toUpperCase();
  const validity = (payload.validity || "DAY").toUpperCase();
  const exchange = (payload.exchange || "NSE").toUpperCase();
  const triggerPrice = Number(payload.triggerPrice || 0);

  if (!symbol) throw new Error("Instrument symbol is required.");
  if (!qty || qty <= 0) throw new Error("Quantity must be greater than 0.");

  const q = getQuote(symbol);
  const marketPrice = q ? q.price : Number(payload.price) || 100;
  const limitPrice = orderType === "MARKET" || orderType === "SL-M" ? marketPrice : Number(payload.price) || marketPrice;

  const state = memStates.get(userId);
  const holdings = memHoldings.get(userId);
  const orders = memOrders.get(userId);

  const segment = product === "CNC" ? "DELIVERY" : product === "NRML" ? "FUTURES" : "INTRADAY";
  const chargesInfo = calculateBrokerageAndCharges({
    segment,
    buyPrice: limitPrice,
    sellPrice: limitPrice,
    qty,
    side: mode,
  });

  const order = {
    _id: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId,
    name: symbol,
    exchange: exchange || (q ? q.exchange : "NSE"),
    qty,
    price: +limitPrice.toFixed(2),
    triggerPrice: +triggerPrice.toFixed(2),
    mode,
    product,
    orderType,
    validity,
    status: "OPEN",
    charges: chargesInfo.totalCharges,
    realizedPnL: 0,
    statusMessage: "Order placed",
    createdAt: new Date().toISOString(),
    executedAt: null,
  };

  // Determine immediate execution vs open order
  let executeImmediately = false;
  if (orderType === "MARKET") {
    executeImmediately = true;
  } else if (orderType === "LIMIT") {
    if ((mode === "BUY" && marketPrice <= limitPrice) || (mode === "SELL" && marketPrice >= limitPrice)) {
      executeImmediately = true;
    }
  } else if (orderType === "SL" || orderType === "SL-M") {
    if (!triggerPrice || triggerPrice <= 0) {
      throw new Error("Trigger price is required for SL / SL-M orders.");
    }
    if ((mode === "BUY" && marketPrice >= triggerPrice) || (mode === "SELL" && marketPrice <= triggerPrice)) {
      executeImmediately = true;
    }
  }

  if (executeImmediately) {
    await settleOrderExecution(userId, order, orderType === "MARKET" ? marketPrice : limitPrice, false);
  } else {
    // Validate & reserve margin for open BUY or check holdings for CNC SELL
    if (mode === "BUY") {
      const leverage = product === "MIS" ? 0.2 : product === "NRML" ? 0.25 : 1.0;
      const reserve = limitPrice * qty * leverage + chargesInfo.totalCharges;
      if (state.funds.availableCash < reserve) {
        throw new Error(`Insufficient margin. Required ₹${reserve.toFixed(2)}, Available ₹${state.funds.availableCash.toFixed(2)}`);
      }
      state.funds.availableCash = +(state.funds.availableCash - reserve).toFixed(2);
      state.funds.usedMargin = +(state.funds.usedMargin + reserve).toFixed(2);
      order.reservedMargin = +reserve.toFixed(2);
    } else if (product === "CNC") {
      const existing = holdings.find((h) => h.name === symbol);
      if (!existing || existing.qty < qty) {
        throw new Error(`Insufficient holdings for ${symbol}. Available: ${existing ? existing.qty : 0}`);
      }
    }
    order.statusMessage = `Pending ${orderType} @ ₹${(orderType.startsWith("SL") ? triggerPrice : limitPrice).toFixed(2)}`;
    await persistState(userId);
  }

  orders.unshift(order);
  await syncOrderDb(userId, order);
  return order;
}

async function modifyOrder(userId, orderId, updates) {
  ensureUserMemory(userId);
  const orders = memOrders.get(userId);
  const order = orders.find((o) => o._id === orderId);
  if (!order) throw new Error("Order not found.");
  if (order.status !== "OPEN") throw new Error("Only OPEN orders can be modified.");

  if (updates.qty && Number(updates.qty) > 0) order.qty = Math.floor(Number(updates.qty));
  if (updates.price !== undefined && Number(updates.price) > 0) order.price = +Number(updates.price).toFixed(2);
  if (updates.triggerPrice !== undefined) order.triggerPrice = +Number(updates.triggerPrice).toFixed(2);
  if (updates.orderType) order.orderType = updates.orderType.toUpperCase();

  order.statusMessage = `Modified @ ₹${order.price.toFixed(2)}`;
  await evaluateMarketTriggers(userId);
  return order;
}

async function cancelOrder(userId, orderId) {
  ensureUserMemory(userId);
  const orders = memOrders.get(userId);
  const state = memStates.get(userId);
  const order = orders.find((o) => o._id === orderId);
  if (!order) throw new Error("Order not found.");
  if (order.status !== "OPEN") throw new Error("Only OPEN orders can be cancelled.");

  if (order.reservedMargin) {
    state.funds.availableCash = +(state.funds.availableCash + order.reservedMargin).toFixed(2);
    state.funds.usedMargin = Math.max(0, +(state.funds.usedMargin - order.reservedMargin).toFixed(2));
    order.reservedMargin = 0;
  }

  order.status = "CANCELLED";
  order.statusMessage = "Cancelled by user";
  await persistState(userId);
  return order;
}

async function executeOrderNow(userId, orderId) {
  ensureUserMemory(userId);
  const orders = memOrders.get(userId);
  const order = orders.find((o) => o._id === orderId);
  if (!order) throw new Error("Order not found.");
  if (order.status !== "OPEN") throw new Error("Order is not OPEN.");

  const q = getQuote(order.name);
  const execPrice = order.orderType === "LIMIT" ? order.price : q ? q.price : order.price;
  await settleOrderExecution(userId, order, execPrice, Boolean(order.reservedMargin));
  return order;
}

async function exitPosition(userId, name, product) {
  ensureUserMemory(userId);
  const positions = memPositions.get(userId);
  const pos = positions.find((p) => p.name === name && (!product || p.product === product));
  if (!pos) throw new Error("Position not found.");

  const mode = pos.qty > 0 ? "SELL" : "BUY";
  const qty = Math.abs(pos.qty);
  const q = getQuote(pos.name);

  if (pos.product === "CNC") {
    // If CNC position is in positions table, remove directly and credit cash
    const state = memStates.get(userId);
    const execPrice = q ? q.price : pos.price;
    const pnl = +((execPrice - pos.avg) * qty).toFixed(2);
    state.funds.availableCash = +(state.funds.availableCash + execPrice * qty).toFixed(2);
    positions.splice(positions.indexOf(pos), 1);

    const ord = {
      _id: `ORD-${Date.now()}`,
      userId,
      name: pos.name,
      exchange: pos.exchange || "NSE",
      qty,
      price: execPrice,
      triggerPrice: 0,
      mode: "SELL",
      product: "CNC",
      orderType: "MARKET",
      validity: "DAY",
      status: "EXECUTED",
      charges: 1.5,
      realizedPnL: pnl,
      statusMessage: "Position squared off",
      createdAt: new Date().toISOString(),
      executedAt: new Date().toISOString(),
    };
    memOrders.get(userId).unshift(ord);
    await syncPositionsDb(userId);
    await persistState(userId);
    return ord;
  }

  return await placeOrder(userId, {
    name: pos.name,
    exchange: pos.exchange || "NSE",
    qty,
    mode,
    product: pos.product,
    orderType: "MARKET",
  });
}

async function convertPosition(userId, name, fromProduct) {
  ensureUserMemory(userId);
  const positions = memPositions.get(userId);
  const pos = positions.find((p) => p.name === name && p.product === fromProduct);
  if (!pos) throw new Error("Position not found.");

  if (pos.qty < 0 && fromProduct === "MIS") {
    throw new Error("Short MIS positions cannot be converted to CNC delivery.");
  }

  const targetProduct = fromProduct === "MIS" ? "CNC" : "MIS";
  const state = memStates.get(userId);
  const diffMargin = pos.avg * Math.abs(pos.qty) * 0.8;

  if (targetProduct === "CNC") {
    if (state.funds.availableCash < diffMargin) {
      throw new Error(`Need additional ₹${diffMargin.toFixed(2)} margin to convert MIS to CNC.`);
    }
    state.funds.availableCash = +(state.funds.availableCash - diffMargin).toFixed(2);
    state.funds.usedMargin = +(state.funds.usedMargin + diffMargin).toFixed(2);
  } else {
    state.funds.availableCash = +(state.funds.availableCash + diffMargin).toFixed(2);
    state.funds.usedMargin = Math.max(0, +(state.funds.usedMargin - diffMargin).toFixed(2));
  }

  pos.product = targetProduct;
  await syncPositionsDb(userId);
  await persistState(userId);
  return pos;
}

// Watchlists
function getWatchlists(userId) {
  ensureUserMemory(userId);
  const state = memStates.get(userId);
  const result = {};
  for (const tab of Object.keys(state.watchlists)) {
    result[tab] = (state.watchlists[tab] || []).map((sym) => {
      const q = getQuote(sym);
      return (
        q || {
          symbol: sym,
          name: sym,
          exchange: "NSE",
          price: 100,
          percent: "0.00%",
          isDown: false,
        }
      );
    });
  }
  return result;
}

async function addToWatchlist(userId, tab = 1, symbol) {
  ensureUserMemory(userId);
  const state = memStates.get(userId);
  const sym = (symbol || "").trim().toUpperCase();
  if (!sym) throw new Error("Symbol required");
  const key = String(tab);
  if (!state.watchlists[key]) state.watchlists[key] = [];
  if (state.watchlists[key].length >= 50) throw new Error("Watchlist limit (50) reached.");
  if (!state.watchlists[key].includes(sym)) {
    state.watchlists[key].push(sym);
    await persistState(userId);
  }
  return getWatchlists(userId);
}

async function removeFromWatchlist(userId, tab = 1, symbol) {
  ensureUserMemory(userId);
  const state = memStates.get(userId);
  const key = String(tab);
  if (state.watchlists[key]) {
    state.watchlists[key] = state.watchlists[key].filter((s) => s !== symbol.toUpperCase());
    await persistState(userId);
  }
  return getWatchlists(userId);
}

// Funds
function getFunds(userId) {
  ensureUserMemory(userId);
  const state = memStates.get(userId);
  return {
    funds: state.funds,
    transactions: state.transactions,
  };
}

async function addFunds(userId, { amount, method = "UPI" }) {
  ensureUserMemory(userId);
  const amt = Number(amount);
  if (!amt || amt <= 0) throw new Error("Amount must be greater than ₹0.");
  const state = memStates.get(userId);
  state.funds.availableCash = +(state.funds.availableCash + amt).toFixed(2);
  state.funds.payin = +(state.funds.payin + amt).toFixed(2);
  state.transactions.unshift({
    id: `TXN-${Date.now()}`,
    type: "PAYIN",
    method,
    amount: +amt.toFixed(2),
    status: "SUCCESS",
    createdAt: new Date().toISOString(),
  });
  await persistState(userId);
  return getFunds(userId);
}

async function withdrawFunds(userId, { amount, bank = "HDFC Bank •••• 4821" }) {
  ensureUserMemory(userId);
  const amt = Number(amount);
  if (!amt || amt <= 0) throw new Error("Amount must be greater than ₹0.");
  const state = memStates.get(userId);
  if (amt > state.funds.availableCash) {
    throw new Error(`Insufficient withdrawable balance. Available ₹${state.funds.availableCash.toFixed(2)}`);
  }
  state.funds.availableCash = +(state.funds.availableCash - amt).toFixed(2);
  state.funds.payout = +(state.funds.payout + amt).toFixed(2);
  state.transactions.unshift({
    id: `TXN-${Date.now()}`,
    type: "PAYOUT",
    method: bank,
    amount: +amt.toFixed(2),
    status: "PROCESSED",
    createdAt: new Date().toISOString(),
  });
  await persistState(userId);
  return getFunds(userId);
}

async function activateCommodity(userId) {
  ensureUserMemory(userId);
  const state = memStates.get(userId);
  const user = memUsers.get(userId);
  state.funds.commodityEnabled = true;
  state.funds.commodityBalance = state.funds.commodityBalance || 25000.0;
  if (user) {
    user.commodityEnabled = true;
    if (!user.segments.includes("MCX")) user.segments.push("MCX");
  }
  await persistState(userId);
  return getFunds(userId);
}

// GTT, Baskets, SIPs
function getGtts(userId) {
  ensureUserMemory(userId);
  return memStates.get(userId).gtts;
}

async function createGtt(userId, payload) {
  ensureUserMemory(userId);
  const symbol = (payload.symbol || "").trim().toUpperCase();
  const triggerPrice = Number(payload.triggerPrice);
  const limitPrice = Number(payload.limitPrice || payload.triggerPrice);
  const qty = Math.floor(Number(payload.qty || 1));
  if (!symbol || !triggerPrice || qty <= 0) throw new Error("Invalid GTT parameters.");

  const gtt = {
    id: `GTT-${Date.now()}`,
    symbol,
    exchange: payload.exchange || "NSE",
    mode: (payload.mode || "BUY").toUpperCase(),
    triggerType: payload.triggerType || "SINGLE",
    triggerPrice: +triggerPrice.toFixed(2),
    limitPrice: +limitPrice.toFixed(2),
    qty,
    product: payload.product || "CNC",
    status: "ACTIVE",
    createdAt: new Date().toISOString(),
  };
  memStates.get(userId).gtts.unshift(gtt);
  await persistState(userId);
  return gtt;
}

async function deleteGtt(userId, id) {
  ensureUserMemory(userId);
  const state = memStates.get(userId);
  state.gtts = state.gtts.filter((g) => g.id !== id);
  await persistState(userId);
  return state.gtts;
}

function getBaskets(userId) {
  ensureUserMemory(userId);
  return memStates.get(userId).baskets;
}

async function createBasket(userId, { name, items = [] }) {
  ensureUserMemory(userId);
  if (!name || !name.trim()) throw new Error("Basket name is required.");
  const basket = {
    id: `BSK-${Date.now()}`,
    name: name.trim(),
    createdAt: new Date().toISOString(),
    items,
  };
  memStates.get(userId).baskets.unshift(basket);
  await persistState(userId);
  return basket;
}

async function addBasketItem(userId, basketId, item) {
  ensureUserMemory(userId);
  const state = memStates.get(userId);
  const basket = state.baskets.find((b) => b.id === basketId);
  if (!basket) throw new Error("Basket not found.");
  const q = getQuote(item.symbol.toUpperCase());
  basket.items.push({
    id: `BI-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    symbol: item.symbol.toUpperCase(),
    exchange: item.exchange || (q ? q.exchange : "NSE"),
    mode: (item.mode || "BUY").toUpperCase(),
    product: (item.product || "CNC").toUpperCase(),
    orderType: (item.orderType || "MARKET").toUpperCase(),
    qty: Math.max(1, Math.floor(Number(item.qty || 1))),
    price: Number(item.price) || (q ? q.price : 100),
  });
  await persistState(userId);
  return basket;
}

async function removeBasketItem(userId, basketId, itemId) {
  ensureUserMemory(userId);
  const state = memStates.get(userId);
  const basket = state.baskets.find((b) => b.id === basketId);
  if (!basket) throw new Error("Basket not found.");
  basket.items = basket.items.filter((i) => i.id !== itemId);
  await persistState(userId);
  return basket;
}

async function deleteBasket(userId, basketId) {
  ensureUserMemory(userId);
  const state = memStates.get(userId);
  state.baskets = state.baskets.filter((b) => b.id !== basketId);
  await persistState(userId);
  return state.baskets;
}

async function executeBasket(userId, basketId) {
  ensureUserMemory(userId);
  const basket = memStates.get(userId).baskets.find((b) => b.id === basketId);
  if (!basket) throw new Error("Basket not found.");
  if (!basket.items.length) throw new Error("Basket has no orders.");

  const results = [];
  for (const item of basket.items) {
    try {
      const ord = await placeOrder(userId, {
        name: item.symbol,
        exchange: item.exchange,
        qty: item.qty,
        price: item.price,
        mode: item.mode,
        product: item.product,
        orderType: item.orderType,
      });
      results.push({ symbol: item.symbol, status: "SUCCESS", orderId: ord._id });
    } catch (err) {
      results.push({ symbol: item.symbol, status: "FAILED", error: err.message });
    }
  }
  return results;
}

function getSips(userId) {
  ensureUserMemory(userId);
  return memStates.get(userId).sips;
}

async function createSip(userId, { name, symbol, qty, frequency = "Monthly (5th)" }) {
  ensureUserMemory(userId);
  if (!symbol || !qty) throw new Error("Symbol and quantity required.");
  const sip = {
    id: `SIP-${Date.now()}`,
    name: name || `${symbol.toUpperCase()} Stock SIP`,
    symbol: symbol.toUpperCase(),
    qty: Math.max(1, Math.floor(Number(qty))),
    frequency,
    status: "ACTIVE",
    nextExecution: "05 Jan 2027",
  };
  memStates.get(userId).sips.unshift(sip);
  await persistState(userId);
  return sip;
}

async function toggleSip(userId, sipId) {
  ensureUserMemory(userId);
  const sip = memStates.get(userId).sips.find((s) => s.id === sipId);
  if (!sip) throw new Error("SIP not found.");
  sip.status = sip.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
  await persistState(userId);
  return sip;
}

async function deleteSip(userId, sipId) {
  ensureUserMemory(userId);
  const state = memStates.get(userId);
  state.sips = state.sips.filter((s) => s.id !== sipId);
  await persistState(userId);
  return state.sips;
}

// Coin Mutual Funds
function getCoinData(userId) {
  ensureUserMemory(userId);
  const investments = memStates.get(userId).mfInvestments;
  return {
    catalog: coinMutualFunds,
    investments: investments.map((inv) => {
      const fund = coinMutualFunds.find((f) => f.id === inv.fundId);
      const currentNav = fund ? fund.nav : inv.avgNav;
      const currentValue = +(inv.units * currentNav).toFixed(2);
      const pnl = +(currentValue - inv.investedAmount).toFixed(2);
      return { ...inv, currentNav, currentValue, pnl };
    }),
  };
}

async function investCoinFund(userId, { fundId, amount, type = "LUMPSUM" }) {
  ensureUserMemory(userId);
  const fund = coinMutualFunds.find((f) => f.id === fundId);
  if (!fund) throw new Error("Mutual fund not found.");
  const amt = Number(amount);
  const min = type === "SIP" ? fund.minSip : fund.minLumpsum;
  if (!amt || amt < min) throw new Error(`Minimum ${type} amount is ₹${min}.`);

  const state = memStates.get(userId);
  if (state.funds.availableCash < amt) {
    throw new Error(`Insufficient funds. Available ₹${state.funds.availableCash.toFixed(2)}`);
  }

  state.funds.availableCash = +(state.funds.availableCash - amt).toFixed(2);
  const units = +(amt / fund.nav).toFixed(3);

  const inv = {
    id: `MFI-${Date.now()}`,
    fundId: fund.id,
    fundName: fund.name,
    type: type.toUpperCase(),
    investedAmount: amt,
    units,
    avgNav: fund.nav,
    sipDay: type === "SIP" ? 10 : null,
    status: "ACTIVE",
    createdAt: new Date().toISOString(),
  };

  state.mfInvestments.unshift(inv);
  state.transactions.unshift({
    id: `TXN-${Date.now()}`,
    type: "COIN MF",
    method: `${fund.name} (${type})`,
    amount: amt,
    status: "ALLOTTED",
    createdAt: new Date().toISOString(),
  });
  await persistState(userId);
  return getCoinData(userId);
}

// IPOs
function getIpos(userId) {
  ensureUserMemory(userId);
  return {
    catalog: ipoCatalog,
    applications: memStates.get(userId).ipoApplications,
  };
}

async function applyIpo(userId, { ipoId, lots = 1, upiId }) {
  ensureUserMemory(userId);
  const ipo = ipoCatalog.find((i) => i.id === ipoId);
  if (!ipo) throw new Error("IPO not found.");
  if (ipo.status !== "OPEN") throw new Error("This IPO is not currently open for bidding.");
  if (!upiId || !upiId.includes("@")) throw new Error("Please enter a valid UPI ID (e.g. name@okaxis).");

  const lotCount = Math.max(1, Math.floor(Number(lots)));
  const amount = ipo.issuePrice * ipo.lotSize * lotCount;
  const state = memStates.get(userId);
  if (state.funds.availableCash < amount) {
    throw new Error(`Insufficient funds to block mandate (₹${amount.toLocaleString("en-IN")}).`);
  }

  state.funds.availableCash = +(state.funds.availableCash - amount).toFixed(2);
  state.funds.usedMargin = +(state.funds.usedMargin + amount).toFixed(2);

  const app = {
    id: `IPO-${Date.now()}`,
    ipoId: ipo.id,
    company: ipo.company,
    symbol: ipo.symbol,
    lots: lotCount,
    qty: ipo.lotSize * lotCount,
    bidPrice: ipo.issuePrice,
    amount,
    upiId,
    status: "MANDATE_ACCEPTED",
    createdAt: new Date().toISOString(),
  };

  state.ipoApplications.unshift(app);
  await persistState(userId);
  return getIpos(userId);
}

// Console P&L & Reports
async function getConsoleReport(userId) {
  ensureUserMemory(userId);
  await evaluateMarketTriggers(userId);
  const holdings = memHoldings.get(userId) || [];
  const positions = memPositions.get(userId) || [];
  const orders = memOrders.get(userId) || [];

  const totalInvestment = holdings.reduce((acc, h) => acc + h.avg * h.qty, 0);
  const currentValue = holdings.reduce((acc, h) => acc + h.price * h.qty, 0);
  const unrealizedHoldingsPnL = +(currentValue - totalInvestment).toFixed(2);
  const unrealizedPositionsPnL = +positions
    .reduce((acc, p) => acc + (p.price - p.avg) * p.qty, 0)
    .toFixed(2);

  const executedOrders = orders.filter((o) => o.status === "EXECUTED");
  const realizedPnL = +executedOrders.reduce((acc, o) => acc + (o.realizedPnL || 0), 0).toFixed(2);
  const totalCharges = +executedOrders.reduce((acc, o) => acc + (o.charges || 0), 0).toFixed(2);

  // Sector breakdown
  const sectorMap = {};
  for (const h of holdings) {
    const sec = h.sector || (getQuote(h.name)?.sector) || "Equity";
    sectorMap[sec] = +( (sectorMap[sec] || 0) + h.price * h.qty ).toFixed(2);
  }

  return {
    summary: {
      totalInvestment: +totalInvestment.toFixed(2),
      currentValue: +currentValue.toFixed(2),
      unrealizedPnL: +(unrealizedHoldingsPnL + unrealizedPositionsPnL).toFixed(2),
      realizedPnL,
      totalCharges,
      netPnL: +(realizedPnL + unrealizedHoldingsPnL + unrealizedPositionsPnL - totalCharges).toFixed(2),
      executedTradesCount: executedOrders.length,
    },
    sectorAllocation: Object.entries(sectorMap).map(([sector, value]) => ({ sector, value })),
    tradebook: executedOrders,
  };
}

// Support Tickets
function getSupportTickets(userId) {
  ensureUserMemory(userId);
  return memStates.get(userId).supportTickets;
}

async function createSupportTicket(userId, { category, subject, description }) {
  ensureUserMemory(userId);
  if (!subject || !subject.trim()) throw new Error("Ticket subject is required.");
  const ticket = {
    id: `TKT-${Math.floor(100000 + Math.random() * 900000)}`,
    category: category || "General",
    subject: subject.trim(),
    description: (description || "").trim(),
    status: "OPEN",
    createdAt: new Date().toISOString(),
  };
  memStates.get(userId).supportTickets.unshift(ticket);
  await persistState(userId);
  return ticket;
}

module.exports = {
  DEMO_USER_ID,
  setDbConnected,
  seedDatabaseIfNeeded,
  resolveUserIdFromReq,
  signupUser,
  loginUser,
  getDemoAuth,
  getUserProfile,
  evaluateMarketTriggers,
  getHoldings: async (userId) => {
    await evaluateMarketTriggers(userId);
    return memHoldings.get(userId) || [];
  },
  getPositions: async (userId) => {
    await evaluateMarketTriggers(userId);
    return memPositions.get(userId) || [];
  },
  getOrders: async (userId) => {
    await evaluateMarketTriggers(userId);
    return memOrders.get(userId) || [];
  },
  placeOrder,
  modifyOrder,
  cancelOrder,
  executeOrderNow,
  exitPosition,
  convertPosition,
  getWatchlists,
  addToWatchlist,
  removeFromWatchlist,
  getFunds,
  addFunds,
  withdrawFunds,
  activateCommodity,
  getGtts,
  createGtt,
  deleteGtt,
  getBaskets,
  createBasket,
  addBasketItem,
  removeBasketItem,
  deleteBasket,
  executeBasket,
  getSips,
  createSip,
  toggleSip,
  deleteSip,
  getCoinData,
  investCoinFund,
  getIpos,
  applyIpo,
  getConsoleReport,
  getSupportTickets,
  createSupportTicket,
  getAllQuotes,
  calculateBrokerageAndCharges,
};
