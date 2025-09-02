const { RESPONSE_CODES, RESPONSE_MESSAGES } = require("../helpers/errors/ResponseCodes")
const influencerService = require("../services/influencer-services")

const influencer = {
    register: async (req, res, next) => {
        try {
            await influencerService.register(req.body);

            return res.status(RESPONSE_CODES.CREATED).json({
                status: RESPONSE_MESSAGES.CREATED,
                message: `influencer ${RESPONSE_MESSAGES.CREATED}`
            });
        } catch (error) {
            next(error);
        }
    },
    login: async (req, res, next) => {
        try {
            const response = await influencerService.login(req.body);

            return res.status(RESPONSE_CODES.SUCCESS).json({
                message: `${RESPONSE_MESSAGES.SUCCESS}: ${response.name} has been logged in successfully.`,
                data: { token: response.token }
            });

        } catch (error) {
            next(error)
        }
    },
    influencerDetails: async (req, res, next) => {
        try {
            const influencer = await influencerService.getInfluencer();
            return res.status(RESPONSE_CODES.SUCCESS).json({
                status: RESPONSE_MESSAGES.SUCCESS,
                message: "All influencers fetched successfully.",
                data: influencer
            });
        } catch (error) {
            next(error)
        }
    },
    influencerDashboard: async (req, res, next) => {
        try {
            const { totalLinks, totalOrders, totalRevenue } = await influencerService.getInfluencerDashboard(req.influencer.id);
            return res.status(RESPONSE_CODES.SUCCESS).json({
                status: RESPONSE_MESSAGES.SUCCESS,
                message: "Data fetched successfully.",
                data: {
                    totalLinks,
                    totalOrders,
                    totalRevenue
                }
            });
        } catch (error) {
            next(error)
        }
    },
    influencerOrders: async (req, res, next) => {
        try {
            const data = await influencerService.getInfluencerOrders(req.influencer.id, req.query);
            return res.status(RESPONSE_CODES.SUCCESS).json({
                status: RESPONSE_MESSAGES.SUCCESS,
                message: "Data fetched successfully.",
                data: data
            });
        } catch (error) {
            next(error)
        }
    }

};

module.exports = influencer;


















