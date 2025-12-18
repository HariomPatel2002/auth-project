const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        index: true
    },

    symbol: {
        type: String,
        required: true // NIFTY / BANKNIFTY
    },

    optionType: {
        type: String,
        enum: ['CALL', 'PUT'],
        required: true
    },

    quantity: {
        type: Number,
        required: true
    },

    entryPrice: {
        type: Number,
        required: true
    },

    exitPrice: {
        type: Number,
        required: true
    },

    tradeType: {
        type: String,
        enum: ['BUY', 'SELL'],
        required: true
    },

    pnl: {
        type: Number
    },

    tradeDate: {
        type: Date,
        required: true,
        index: true
    }

}, { timestamps: true });

module.exports = mongoose.model("Trades", tradeSchema);
