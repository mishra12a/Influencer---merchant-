const referrallinkService = require("../services/referrallink-service");
const referralLinkService = require("../services/referrallink-service");
const { RESPONSE_CODES, RESPONSE_MESSAGES } = require("../helpers/errors/ResponseCodes");
const db = require("../models/index");
const referrallinkController = {};

referrallinkController.getProductWithRef = async (req, res, next) => {
    try {
        const { product_code } = req.params;
        const influencerEmail = req.influencer.email;

        const result = await referralLinkService.getProductWithRef(product_code, influencerEmail);

        if (result.error === "INFLUENCER_NOT_FOUND" || result.error === "PRODUCT_NOT_FOUND") {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({ message: RESPONSE_MESSAGES.NOT_FOUND });
        }

        return res.status(RESPONSE_CODES.SUCCESS).json({
            message: RESPONSE_MESSAGES.SUCCESS,
            data: result
        });

    } catch (error) {
        next(error);
    }
};

referrallinkController.getReferralLinks = async (req, res, next) => {
    try { 
        const influencerEmail = req.influencer.email;
        const data = await referrallinkService.getReferralLinks(influencerEmail,req.query);
      

        return res.status(RESPONSE_CODES.SUCCESS).json({
            message: RESPONSE_MESSAGES.SUCCESS,
            data: data
        });
    } catch (error) {
      next(error)
    }
};

referrallinkController.getsingleProduct = async (req, res, next) => {
        const { product_code } = req.params;
    try {
        const product = await db.Product.findOne({ where: { product_code } });

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        return res.json(product);
    } catch (error) {
        next(error);
    }
};

    referrallinkController.getProduct = async (req, res) => {
        try {
            const { product_code } = req.params;
            const influencerCode = req.query.ref;

            const product = await referralLinkService.getProduct(product_code, influencerCode);
            if (!product) {
                return res.status(404).json({ message: "Product not found" });
            }

            return res.status(200).json({
                message: "Product retrieved successfully",
                data: product
            });
        } catch (error) {
            console.error("Error fetching product:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
    }

module.exports = referrallinkController;