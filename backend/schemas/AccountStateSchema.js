const { Schema } = require("mongoose");

const AccountStateSchema = new Schema({
  userId: { type: String, unique: true, required: true },
  funds: {
    availableCash: { type: Number, default: 125000.0 },
    openingBalance: { type: Number, default: 125000.0 },
    usedMargin: { type: Number, default: 0 },
    payin: { type: Number, default: 0 },
    payout: { type: Number, default: 0 },
    collateral: { type: Number, default: 0 },
    commodityEnabled: { type: Boolean, default: false },
    commodityBalance: { type: Number, default: 0 },
  },
  transactions: { type: Array, default: [] },
  watchlists: { type: Object, default: {} },
  gtts: { type: Array, default: [] },
  baskets: { type: Array, default: [] },
  sips: { type: Array, default: [] },
  mfInvestments: { type: Array, default: [] },
  ipoApplications: { type: Array, default: [] },
  supportTickets: { type: Array, default: [] },
});

module.exports = { AccountStateSchema };
