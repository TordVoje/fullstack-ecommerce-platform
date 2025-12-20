const { getStatsData } = require('../services/statsService');
const { successResponse, errorResponse } = require('../utils/response');

const getDashboardStats = async (req, res) => {
    try {
        const data = await getStatsData();
        return res.status(200).json(
            successResponse('Dashboard stats', data)
        );
    } catch (error) {
        console.error('Stats error:', error);
        return res.status(500).json(
            errorResponse('Failed to load stats', 500, { error: error.message })
        );
    }
};

module.exports = {
    getDashboardStats
};
