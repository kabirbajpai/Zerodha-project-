const instrumentsSeed = [
  {
    symbol: "INFY",
    name: "Infosys Ltd.",
    exchange: "NSE",
    sector: "IT",
    basePrice: 1555.45,
    prevClose: 1580.75,
    lotSize: 1,
    week52High: 1733.0,
    week52Low: 1215.45,
  },
  {
    symbol: "ONGC",
    name: "Oil & Natural Gas Corp.",
    exchange: "NSE",
    sector: "Energy",
    basePrice: 116.8,
    prevClose: 116.9,
    lotSize: 1,
    week52High: 142.5,
    week52Low: 98.2,
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    exchange: "NSE",
    sector: "IT",
    basePrice: 3194.8,
    prevClose: 3202.8,
    lotSize: 1,
    week52High: 3575.0,
    week52Low: 2865.0,
  },
  {
    symbol: "KPITTECH",
    name: "KPIT Technologies Ltd.",
    exchange: "NSE",
    sector: "IT",
    basePrice: 266.45,
    prevClose: 257.35,
    lotSize: 1,
    week52High: 312.0,
    week52Low: 185.0,
  },
  {
    symbol: "QUICKHEAL",
    name: "Quick Heal Technologies",
    exchange: "NSE",
    sector: "IT",
    basePrice: 308.55,
    prevClose: 309.0,
    lotSize: 1,
    week52High: 345.0,
    week52Low: 210.0,
  },
  {
    symbol: "WIPRO",
    name: "Wipro Ltd.",
    exchange: "NSE",
    sector: "IT",
    basePrice: 577.75,
    prevClose: 575.9,
    lotSize: 1,
    week52High: 625.0,
    week52Low: 412.0,
  },
  {
    symbol: "M&M",
    name: "Mahindra & Mahindra",
    exchange: "NSE",
    sector: "Auto",
    basePrice: 779.8,
    prevClose: 779.9,
    lotSize: 1,
    week52High: 890.0,
    week52Low: 650.0,
  },
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd.",
    exchange: "NSE",
    sector: "Energy",
    basePrice: 2112.4,
    prevClose: 2082.4,
    lotSize: 1,
    week52High: 2420.0,
    week52Low: 1880.0,
  },
  {
    symbol: "HINDUNILVR",
    name: "Hindustan Unilever Ltd.",
    exchange: "NSE",
    sector: "FMCG",
    basePrice: 2417.4,
    prevClose: 2412.3,
    lotSize: 1,
    week52High: 2740.0,
    week52Low: 2150.0,
  },
  {
    symbol: "BHARTIARTL",
    name: "Bharti Airtel Ltd.",
    exchange: "NSE",
    sector: "Telecom",
    basePrice: 541.15,
    prevClose: 525.45,
    lotSize: 1,
    week52High: 598.0,
    week52Low: 455.0,
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Ltd.",
    exchange: "NSE",
    sector: "Banking",
    basePrice: 1522.35,
    prevClose: 1520.7,
    lotSize: 1,
    week52High: 1725.0,
    week52Low: 1363.0,
  },
  {
    symbol: "ITC",
    name: "ITC Ltd.",
    exchange: "NSE",
    sector: "FMCG",
    basePrice: 207.9,
    prevClose: 206.25,
    lotSize: 1,
    week52High: 248.0,
    week52Low: 192.0,
  },
  {
    symbol: "SBIN",
    name: "State Bank of India",
    exchange: "NSE",
    sector: "Banking",
    basePrice: 430.2,
    prevClose: 431.65,
    lotSize: 1,
    week52High: 542.0,
    week52Low: 365.0,
  },
  {
    symbol: "SGBMAY29",
    name: "Sovereign Gold Bond May 29",
    exchange: "NSE",
    sector: "Bonds",
    basePrice: 4719.0,
    prevClose: 4711.9,
    lotSize: 1,
    week52High: 5100.0,
    week52Low: 4450.0,
  },
  {
    symbol: "TATAPOWER",
    name: "Tata Power Co. Ltd.",
    exchange: "NSE",
    sector: "Power",
    basePrice: 124.15,
    prevClose: 124.45,
    lotSize: 1,
    week52High: 168.0,
    week52Low: 96.0,
  },
  {
    symbol: "EVEREADY",
    name: "Eveready Industries",
    exchange: "NSE",
    sector: "Consumer",
    basePrice: 312.35,
    prevClose: 316.27,
    lotSize: 1,
    week52High: 390.0,
    week52Low: 270.0,
  },
  {
    symbol: "JUBLFOOD",
    name: "Jubilant FoodWorks",
    exchange: "NSE",
    sector: "Consumer",
    basePrice: 3082.65,
    prevClose: 3124.75,
    lotSize: 1,
    week52High: 3560.0,
    week52Low: 2680.0,
  },
  {
    symbol: "TATAMOTORS",
    name: "Tata Motors Ltd.",
    exchange: "NSE",
    sector: "Auto",
    basePrice: 924.5,
    prevClose: 910.2,
    lotSize: 1,
    week52High: 1065.0,
    week52Low: 685.0,
  },
  {
    symbol: "ZOMATO",
    name: "Zomato Ltd.",
    exchange: "NSE",
    sector: "Tech",
    basePrice: 248.3,
    prevClose: 242.1,
    lotSize: 1,
    week52High: 298.0,
    week52Low: 142.0,
  },
  {
    symbol: "BAJFINANCE",
    name: "Bajaj Finance Ltd.",
    exchange: "NSE",
    sector: "Finance",
    basePrice: 6842.15,
    prevClose: 6795.0,
    lotSize: 1,
    week52High: 7830.0,
    week52Low: 6180.0,
  },
  {
    symbol: "ICICIBANK",
    name: "ICICI Bank Ltd.",
    exchange: "NSE",
    sector: "Banking",
    basePrice: 1264.8,
    prevClose: 1252.4,
    lotSize: 1,
    week52High: 1362.0,
    week52Low: 985.0,
  },
  {
    symbol: "SUNPHARMA",
    name: "Sun Pharmaceutical",
    exchange: "NSE",
    sector: "Pharma",
    basePrice: 1782.6,
    prevClose: 1791.2,
    lotSize: 1,
    week52High: 1960.0,
    week52Low: 1320.0,
  },
  {
    symbol: "ADANIENT",
    name: "Adani Enterprises Ltd.",
    exchange: "BSE",
    sector: "Conglomerate",
    basePrice: 2890.4,
    prevClose: 2845.1,
    lotSize: 1,
    week52High: 3743.0,
    week52Low: 2142.0,
  },
  {
    symbol: "NIFTY 24500 CE",
    name: "NIFTY DEC 24500 CE",
    exchange: "NFO",
    sector: "Derivatives",
    basePrice: 184.5,
    prevClose: 162.3,
    lotSize: 25,
    week52High: 420.0,
    week52Low: 45.0,
  },
  {
    symbol: "BANKNIFTY FUT",
    name: "BANKNIFTY DEC FUT",
    exchange: "NFO",
    sector: "Derivatives",
    basePrice: 52140.0,
    prevClose: 51890.0,
    lotSize: 15,
    week52High: 54467.0,
    week52Low: 46500.0,
  },
  {
    symbol: "GOLDM FUT",
    name: "GOLD MINI MCX FUT",
    exchange: "MCX",
    sector: "Commodity",
    basePrice: 76420.0,
    prevClose: 76110.0,
    lotSize: 1,
    week52High: 79800.0,
    week52Low: 65200.0,
  },
];

const defaultHoldings = [
  { name: "BHARTIARTL", qty: 2, avg: 538.05, price: 541.15, net: "+0.58%", day: "+2.99%", sector: "Telecom", exchange: "NSE" },
  { name: "HDFCBANK", qty: 2, avg: 1383.4, price: 1522.35, net: "+10.04%", day: "+0.11%", sector: "Banking", exchange: "NSE" },
  { name: "HINDUNILVR", qty: 1, avg: 2335.85, price: 2417.4, net: "+3.49%", day: "+0.21%", sector: "FMCG", exchange: "NSE" },
  { name: "INFY", qty: 1, avg: 1350.5, price: 1555.45, net: "+15.18%", day: "-1.60%", isLoss: true, sector: "IT", exchange: "NSE" },
  { name: "ITC", qty: 5, avg: 202.0, price: 207.9, net: "+2.92%", day: "+0.80%", sector: "FMCG", exchange: "NSE" },
  { name: "KPITTECH", qty: 5, avg: 250.3, price: 266.45, net: "+6.45%", day: "+3.54%", sector: "IT", exchange: "NSE" },
  { name: "M&M", qty: 2, avg: 809.9, price: 779.8, net: "-3.72%", day: "-0.01%", isLoss: true, sector: "Auto", exchange: "NSE" },
  { name: "RELIANCE", qty: 1, avg: 2193.7, price: 2112.4, net: "-3.71%", day: "+1.44%", sector: "Energy", exchange: "NSE" },
  { name: "SBIN", qty: 4, avg: 324.35, price: 430.2, net: "+32.63%", day: "-0.34%", isLoss: true, sector: "Banking", exchange: "NSE" },
  { name: "SGBMAY29", qty: 2, avg: 4727.0, price: 4719.0, net: "-0.17%", day: "+0.15%", sector: "Bonds", exchange: "NSE" },
  { name: "TATAPOWER", qty: 5, avg: 104.2, price: 124.15, net: "+19.15%", day: "-0.24%", isLoss: true, sector: "Power", exchange: "NSE" },
  { name: "TCS", qty: 1, avg: 3041.7, price: 3194.8, net: "+5.03%", day: "-0.25%", isLoss: true, sector: "IT", exchange: "NSE" },
  { name: "WIPRO", qty: 4, avg: 489.3, price: 577.75, net: "+18.08%", day: "+0.32%", sector: "IT", exchange: "NSE" },
];

const defaultPositions = [
  {
    product: "CNC",
    name: "EVEREADY",
    qty: 2,
    avg: 316.27,
    price: 312.35,
    net: "-1.24%",
    day: "-1.24%",
    isLoss: true,
    exchange: "NSE",
  },
  {
    product: "MIS",
    name: "JUBLFOOD",
    qty: 1,
    avg: 3124.75,
    price: 3082.65,
    net: "-1.35%",
    day: "-1.35%",
    isLoss: true,
    exchange: "NSE",
  },
];

const defaultWatchlists = {
  1: ["INFY", "ONGC", "TCS", "KPITTECH", "QUICKHEAL", "WIPRO", "M&M", "RELIANCE", "HINDUNILVR"],
  2: ["HDFCBANK", "ICICIBANK", "SBIN", "BAJFINANCE", "ITC", "BHARTIARTL"],
  3: ["TATAMOTORS", "TATAPOWER", "ZOMATO", "ADANIENT", "SUNPHARMA"],
  4: ["NIFTY 24500 CE", "BANKNIFTY FUT", "SGBMAY29"],
  5: ["GOLDM FUT", "RELIANCE", "TCS", "INFY"],
};

const coinMutualFunds = [
  {
    id: "mf-ppfas",
    name: "Parag Parikh Flexi Cap Fund",
    category: "Flexi Cap • Equity",
    amc: "PPFAS Mutual Fund",
    plan: "Direct Growth",
    nav: 84.62,
    cagr1Y: 26.4,
    cagr3Y: 19.8,
    cagr5Y: 24.1,
    minLumpsum: 1000,
    minSip: 1000,
    expenseRatio: "0.62%",
    risk: "Very High",
    rating: 5,
  },
  {
    id: "mf-uti-nifty",
    name: "UTI Nifty 50 Index Fund",
    category: "Index • Large Cap",
    amc: "UTI Mutual Fund",
    plan: "Direct Growth",
    nav: 162.18,
    cagr1Y: 18.2,
    cagr3Y: 14.9,
    cagr5Y: 16.5,
    minLumpsum: 5000,
    minSip: 500,
    expenseRatio: "0.18%",
    risk: "High",
    rating: 5,
  },
  {
    id: "mf-quant-small",
    name: "Quant Small Cap Fund",
    category: "Small Cap • Equity",
    amc: "Quant Mutual Fund",
    plan: "Direct Growth",
    nav: 274.95,
    cagr1Y: 38.7,
    cagr3Y: 29.4,
    cagr5Y: 42.3,
    minLumpsum: 5000,
    minSip: 1000,
    expenseRatio: "0.64%",
    risk: "Very High",
    rating: 5,
  },
  {
    id: "mf-hdfc-mid",
    name: "HDFC Mid-Cap Opportunities Fund",
    category: "Mid Cap • Equity",
    amc: "HDFC Mutual Fund",
    plan: "Direct Growth",
    nav: 192.4,
    cagr1Y: 31.2,
    cagr3Y: 24.6,
    cagr5Y: 26.8,
    minLumpsum: 100,
    minSip: 100,
    expenseRatio: "0.76%",
    risk: "Very High",
    rating: 5,
  },
  {
    id: "mf-sbi-contra",
    name: "SBI Contra Fund",
    category: "Contra • Equity",
    amc: "SBI Mutual Fund",
    plan: "Direct Growth",
    nav: 368.12,
    cagr1Y: 29.5,
    cagr3Y: 25.1,
    cagr5Y: 29.0,
    minLumpsum: 5000,
    minSip: 500,
    expenseRatio: "0.61%",
    risk: "Very High",
    rating: 4,
  },
  {
    id: "mf-zerodha-nifty",
    name: "Zerodha Nifty LargeMidcap 250 Index",
    category: "Index • LargeMidcap",
    amc: "Zerodha Fund House",
    plan: "Direct Growth",
    nav: 14.85,
    cagr1Y: 24.9,
    cagr3Y: 18.4,
    cagr5Y: 19.8,
    minLumpsum: 100,
    minSip: 100,
    expenseRatio: "0.26%",
    risk: "Very High",
    rating: 5,
  },
];

const ipoCatalog = [
  {
    id: "ipo-swiggy-tech",
    company: "Swiggy Bundl Technologies",
    symbol: "SWIGGY",
    status: "OPEN",
    priceRange: "₹371 - ₹390",
    issuePrice: 390,
    lotSize: 38,
    minInvestment: 14820,
    issueSize: "₹11,327 Cr",
    subscription: "3.59x",
    gmp: "+₹24 (+6.1%)",
    closeDate: "06 Dec 2026",
  },
  {
    id: "ipo-ntpc-green",
    company: "NTPC Green Energy Ltd.",
    symbol: "NTPCGREEN",
    status: "OPEN",
    priceRange: "₹102 - ₹108",
    issuePrice: 108,
    lotSize: 138,
    minInvestment: 14904,
    issueSize: "₹10,000 Cr",
    subscription: "2.42x",
    gmp: "+₹14 (+12.9%)",
    closeDate: "08 Dec 2026",
  },
  {
    id: "ipo-zepto-retail",
    company: "Zepto Quick Commerce Ltd.",
    symbol: "ZEPTO",
    status: "UPCOMING",
    priceRange: "₹420 - ₹445",
    issuePrice: 445,
    lotSize: 33,
    minInvestment: 14685,
    issueSize: "₹6,500 Cr",
    subscription: "Opens Soon",
    gmp: "+₹65 (+14.6%)",
    closeDate: "15 Dec 2026",
  },
  {
    id: "ipo-nsdl-depository",
    company: "National Securities Depository (NSDL)",
    symbol: "NSDL",
    status: "UPCOMING",
    priceRange: "₹760 - ₹800",
    issuePrice: 800,
    lotSize: 18,
    minInvestment: 14400,
    issueSize: "₹3,000 Cr",
    subscription: "Opens Soon",
    gmp: "+₹115 (+14.4%)",
    closeDate: "20 Dec 2026",
  },
];

// Live market state in memory
const marketQuotes = new Map();
const marketIndices = {
  NIFTY50: { name: "NIFTY 50", price: 24486.25, prevClose: 24362.1, change: 124.15, percent: "+0.51%" },
  SENSEX: { name: "SENSEX", price: 80845.6, prevClose: 80458.2, change: 387.4, percent: "+0.48%" },
};

function initMarketQuotes() {
  if (marketQuotes.size > 0) return;
  for (const inst of instrumentsSeed) {
    const change = +(inst.basePrice - inst.prevClose).toFixed(2);
    const pct = inst.prevClose > 0 ? +((change / inst.prevClose) * 100).toFixed(2) : 0;
    marketQuotes.set(inst.symbol, {
      ...inst,
      price: inst.basePrice,
      open: +(inst.prevClose * (1 + (Math.random() - 0.5) * 0.006)).toFixed(2),
      high: +(inst.basePrice * 1.012).toFixed(2),
      low: +(inst.basePrice * 0.988).toFixed(2),
      volume: Math.floor(150000 + Math.random() * 4500000),
      change,
      percent: `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`,
      isDown: pct < 0,
      lastTickAt: Date.now(),
    });
  }
}

initMarketQuotes();

function tickMarket() {
  initMarketQuotes();
  for (const [symbol, q] of marketQuotes.entries()) {
    const drift = (Math.random() - 0.495) * 0.0035; // +-0.35% max per tick
    const nextPrice = Math.max(1, +(q.price * (1 + drift)).toFixed(2));
    const change = +(nextPrice - q.prevClose).toFixed(2);
    const pct = q.prevClose > 0 ? +((change / q.prevClose) * 100).toFixed(2) : 0;
    q.price = nextPrice;
    q.high = Math.max(q.high, nextPrice);
    q.low = Math.min(q.low, nextPrice);
    q.volume += Math.floor(Math.random() * 4500);
    q.change = change;
    q.percent = `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`;
    q.isDown = pct < 0;
    q.lastTickAt = Date.now();
    marketQuotes.set(symbol, q);
  }

  for (const key of Object.keys(marketIndices)) {
    const idx = marketIndices[key];
    const drift = (Math.random() - 0.495) * 0.0012;
    const nextPrice = +(idx.price * (1 + drift)).toFixed(2);
    const change = +(nextPrice - idx.prevClose).toFixed(2);
    const pct = +((change / idx.prevClose) * 100).toFixed(2);
    idx.price = nextPrice;
    idx.change = change;
    idx.percent = `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`;
    idx.isDown = pct < 0;
  }
}

function getQuote(symbol) {
  initMarketQuotes();
  return marketQuotes.get(symbol) || null;
}

function getAllQuotes() {
  initMarketQuotes();
  return Array.from(marketQuotes.values());
}

function getMarketDepth(symbol) {
  const q = getQuote(symbol);
  if (!q) return null;
  const step = q.price > 1000 ? 0.5 : 0.05;
  const bids = [];
  const asks = [];
  let totalBidQty = 0;
  let totalAskQty = 0;
  for (let i = 0; i < 5; i++) {
    const bidQty = Math.floor(25 + Math.random() * 650);
    const askQty = Math.floor(25 + Math.random() * 650);
    totalBidQty += bidQty;
    totalAskQty += askQty;
    bids.push({
      price: +(q.price - (i + 1) * step).toFixed(2),
      orders: Math.floor(1 + Math.random() * 14),
      qty: bidQty,
    });
    asks.push({
      price: +(q.price + (i + 1) * step).toFixed(2),
      orders: Math.floor(1 + Math.random() * 14),
      qty: askQty,
    });
  }
  return {
    symbol: q.symbol,
    price: q.price,
    bids,
    asks,
    totalBidQty,
    totalAskQty,
    ohlc: {
      open: q.open,
      high: q.high,
      low: q.low,
      prevClose: q.prevClose,
      volume: q.volume,
      week52High: q.week52High,
      week52Low: q.week52Low,
    },
  };
}

function getPriceHistory(symbol, range = "1M") {
  const q = getQuote(symbol);
  const current = q ? q.price : 1000;
  const pointsMap = {
    "1D": { count: 24, labelsPrefix: "H", vol: 0.004 },
    "1W": { count: 7, labelsPrefix: "Day ", vol: 0.012 },
    "1M": { count: 30, labelsPrefix: "D", vol: 0.018 },
    "6M": { count: 26, labelsPrefix: "W", vol: 0.032 },
    "1Y": { count: 12, labelsPrefix: "M", vol: 0.05 },
  };
  const cfg = pointsMap[range] || pointsMap["1M"];
  const series = [];
  let price = current * (1 - cfg.vol * 1.4);

  // Deterministic pseudo-random seeded by symbol + range so chart looks stable per symbol
  let seed = symbol.split("").reduce((a, c) => a + c.charCodeAt(0), 0) + cfg.count * 17;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  for (let i = 0; i < cfg.count; i++) {
    if (i === cfg.count - 1) {
      price = current;
    } else {
      const delta = (rand() - 0.46) * cfg.vol;
      price = Math.max(1, +(price * (1 + delta)).toFixed(2));
    }
    const label =
      range === "1D"
        ? `${9 + Math.floor((i * 6.5) / cfg.count)}:${i % 2 === 0 ? "15" : "45"}`
        : `${cfg.labelsPrefix}${i + 1}`;
    series.push({ label, price });
  }
  return {
    symbol,
    range,
    currentPrice: current,
    series,
  };
}

function calculateBrokerageAndCharges({ segment = "DELIVERY", buyPrice = 0, sellPrice = 0, qty = 1, side = "BUY" }) {
  const price = side === "SELL" ? sellPrice || buyPrice : buyPrice || sellPrice;
  const turnover = Math.max(0, Number(price) * Number(qty));

  let brokerage = 0;
  let stt = 0;
  let exchangeTxn = 0;
  let stampDuty = 0;

  if (segment === "DELIVERY" || segment === "CNC") {
    brokerage = 0;
    stt = turnover * 0.001; // 0.1% on buy & sell
    exchangeTxn = turnover * 0.0000322;
    stampDuty = side === "BUY" ? turnover * 0.00015 : 0;
  } else if (segment === "INTRADAY" || segment === "MIS") {
    brokerage = Math.min(20, turnover * 0.0003);
    stt = side === "SELL" ? turnover * 0.00025 : 0;
    exchangeTxn = turnover * 0.0000322;
    stampDuty = side === "BUY" ? turnover * 0.00003 : 0;
  } else if (segment === "FUTURES" || segment === "NRML") {
    brokerage = Math.min(20, turnover * 0.0003);
    stt = side === "SELL" ? turnover * 0.0002 : 0;
    exchangeTxn = turnover * 0.0000188;
    stampDuty = side === "BUY" ? turnover * 0.00002 : 0;
  } else if (segment === "OPTIONS") {
    brokerage = 20;
    stt = side === "SELL" ? turnover * 0.001 : 0;
    exchangeTxn = turnover * 0.0003503;
    stampDuty = side === "BUY" ? turnover * 0.00003 : 0;
  }

  const sebiCharges = turnover * 0.000001;
  const gst = 0.18 * (brokerage + sebiCharges + exchangeTxn);
  const totalCharges = +(brokerage + stt + exchangeTxn + sebiCharges + stampDuty + gst).toFixed(2);

  return {
    turnover: +turnover.toFixed(2),
    brokerage: +brokerage.toFixed(2),
    stt: +stt.toFixed(2),
    exchangeTxn: +exchangeTxn.toFixed(2),
    sebiCharges: +sebiCharges.toFixed(2),
    stampDuty: +stampDuty.toFixed(2),
    gst: +gst.toFixed(2),
    totalCharges,
  };
}

module.exports = {
  instrumentsSeed,
  defaultHoldings,
  defaultPositions,
  defaultWatchlists,
  coinMutualFunds,
  ipoCatalog,
  marketIndices,
  tickMarket,
  getQuote,
  getAllQuotes,
  getMarketDepth,
  getPriceHistory,
  calculateBrokerageAndCharges,
};
