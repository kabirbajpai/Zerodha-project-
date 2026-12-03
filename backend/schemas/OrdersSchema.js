const { Schema } = require("mongoose");

const OrdersSchema = new Schema({
  userId: { type: String, default: "ZU2048", index: true },
  name: String,
  exchange: { type: String, default: "NSE" },
  qty: Number,
  price: Number,
  triggerPrice: { type: Number, default: 0 },
  mode: { type: String, default: "BUY" }, // BUY | SELL
  product: { type: String, default: "CNC" }, // CNC | MIS | NRML
  orderType: { type: String, default: "MARKET" }, // MARKET | LIMIT | SL | SL-M
  validity: { type: String, default: "DAY" }, // DAY | IOC
  status: { type: String, default: "EXECUTED" }, // OPEN | EXECUTED | CANCELLED | REJECTED
  charges: { type: Number, default: 0 },
  realizedPnL: { type: Number, default: 0 },
  statusMessage: { type: String, default: "" },
  createdAt: { type: String },
  executedAt: { type: String },
});

module.exports = { OrdersSchema };
