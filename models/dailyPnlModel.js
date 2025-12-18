const { required } = require('joi');
const mongoose = require('mongoose');

const dailyPnlSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    index: true
  },

  date: {
    type: String, // "2025-12-14"
    index: true
  },

  totalPnl: {
    type: Number,
    required
  },

  totalTrades: {
    type: Number
  },

  winningTrades: {
    type: Number
  },
  
  losingTrades: {
    type: Number
  }

}, { timestamps: true });

module.exports = mongoose.model("Daily-Trades", dailyPnlSchema);
