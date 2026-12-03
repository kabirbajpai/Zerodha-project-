const { Schema } = require("mongoose");

const HoldingsSchema = new Schema({
  userId: { type: String, default: "ZU2048", index: true },
  name: String,
  qty: Number,
  avg: Number,
  price: Number,
  net: String,
  day: String,
  isLoss: Boolean,
  sector: { type: String, default: "Equity" },
  exchange: { type: String, default: "NSE" },
});

module.exports = { HoldingsSchema };
