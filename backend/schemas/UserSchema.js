const { Schema } = require("mongoose");

const UserSchema = new Schema({
  userId: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  mobile: { type: String, default: "" },
  email: { type: String, default: "" },
  pan: { type: String, default: "ABCDE1234F" },
  dematId: { type: String, default: "1208160012345678" },
  segments: { type: [String], default: ["NSE", "BSE", "NFO"] },
  commodityEnabled: { type: Boolean, default: false },
  passwordHash: { type: String, required: true },
  passwordSalt: { type: String, required: true },
  createdAt: { type: String },
});

module.exports = { UserSchema };
