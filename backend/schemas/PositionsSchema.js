const { Schema } = require("mongoose");

const PositionsSchema = new Schema({
  userId: { type: String, default: "ZU2048", index: true },
  product: { type: String, default: "MIS" },
  exchange: { type: String, default: "NSE" },
  name: String,
  qty: Number,
  avg: Number,
  price: Number,
  net: String,
  day: String,
  isLoss: Boolean,
  realizedPnL: { type: Number, default: 0 },
});

module.exports = { PositionsSchema };
