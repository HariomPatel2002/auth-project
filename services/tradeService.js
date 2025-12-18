const User = require('../models/usersModel');
const Trade = require('../models/tradesModel');

class TradeService {
    // Renamed method to match controller call
    async getTradesBetweenDates(userId, startDate, endDate) {
        // Check user exists
        const existingUser = await User.findById(userId);
        if (!existingUser) {
            return { status: 404, success: false, message: 'User does not exist' };
        }

        // Check startDate and endDate
        if (!startDate || !endDate) {
            return { status: 400, success: false, message: "startDate and endDate are required" };
        }

        // Convert to Date objects
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);

        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        // Fetch trades
        const trades = await Trade.find({
            userId,
            tradeDate: { $gte: start, $lte: end }
        }).sort({ tradeDate: 1 });

        return { status: 200, success: true, count: trades.length, data: trades };
    }
}

module.exports = new TradeService();
