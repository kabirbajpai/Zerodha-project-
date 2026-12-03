const { model } = require("mongoose");
const { AccountStateSchema } = require("../schemas/AccountStateSchema");

const AccountStateModel = model("accountstate", AccountStateSchema);

module.exports = { AccountStateModel };
