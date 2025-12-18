const TradeService = require('../services/tradeService');

exports.getTradeBetweenDates = async (req, res) => {
    try {
        // Use req.body for POST request
        const userId = req.user?.userId || "693f7a87cbb063c71ac46dea";
        const { startDate, endDate } = req.body;

        const response = await TradeService.getTradesBetweenDates(userId, startDate, endDate);

        return res.status(response.status).json(response);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: 500, success: false, message: 'Server error' });
    }
};
