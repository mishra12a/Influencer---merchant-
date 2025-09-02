const orderService = require('../services/order-service');
const { RESPONSE_CODES, RESPONSE_MESSAGES } = require("../helpers/errors/ResponseCodes")

exports.orderDetails = async (req, res, next) => {
    try {
        const orders = await orderService.get(req.merchant.id,req.query);
        return res.status(RESPONSE_CODES.SUCCESS).json({
            status: RESPONSE_MESSAGES.SUCCESS,
            message: "All orders fetched successfully.",
            data: orders
        });
    } catch (error) {
        next(error);
    }
};

exports.getInfluencerOrders = async (req, res, next) => {
    try {

        const influencerId = req.influencer?.id; // Get influencer ID from middleware

        if (!influencerId) {

            return res.status(RESPONSE_CODES.NOT_FOUND).json({ message: "influencer_id is required, " + RESPONSE_MESSAGES.NOT_FOUND });
        }
        await orderService.getInfluencer(influencerId);
        return res.status(RESPONSE_CODES.SUCCESS).json({
            status: RESPONSE_MESSAGES.SUCCESS,

        });
    } catch (error) {
        next(error);
    }
};

exports.createorder = async (req, res, next) => {
    try {
        const { productId, storeId, referral_link, quantity } = req.body;
        
        
        const order = await orderService.createorderservice({ productId, storeId, referral_link, quantity });

        return res.status(RESPONSE_CODES.CREATED).json({
            status: RESPONSE_MESSAGES.CREATED,
            message: "Order created successfully.",
            data: order
        });

    } catch (error) {
        next(error);
    }
};
