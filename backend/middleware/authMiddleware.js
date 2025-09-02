// const db = require('../models/index');
const CustomError = require('../helpers/errors/CustomErrors');
const { RESPONSE_CODES, RESPONSE_MESSAGES } = require('../helpers/errors/ResponseCodes');
const verifyToken = require('../helpers/verifyToken');
const db = require("../models/index");

const tokenVerification = async (req) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        console.log("Authorization header missing or invalid");
        throw new CustomError(RESPONSE_CODES.UNAUTHORIZED, RESPONSE_MESSAGES.UNAUTHORIZED);
    }
    try {
        const data = await verifyToken(token);
        if (!data?.merchant_email && !data?.email) throw new CustomError(RESPONSE_CODES.UNAUTHORIZED, RESPONSE_MESSAGES.UNAUTHORIZED);
        return data;
    } catch (error) {
        console.error("JWT verification failed:", error);
        throw new CustomError(RESPONSE_CODES.UNAUTHORIZED, RESPONSE_MESSAGES.UNAUTHORIZED);
    }
}

const influencerAuth = async (req, res, next) => {
    try {
        const data = await tokenVerification(req);

        let influencer = await db.Influencer.findOne({
            where: {
                email: data.email,
            },
        });
        if (!influencer) {
            throw new CustomError(RESPONSE_CODES.BAD_GATEWAY, RESPONSE_MESSAGES.UNAUTHORIZED);
        }

        influencer = JSON.parse(JSON.stringify(influencer)); // convert sequelize object to plain object

        req.influencer = influencer;
        next();

    } catch (error) {
        console.log('error while verifying influencer token: ', error);
        next(error);
    }
}

const merchantAuth = async (req, res, next) => {
    try {
        const data = await tokenVerification(req);
        let merchant = await db.Store.findOne({
            where: {
                merchant_email: data.merchant_email
            }
        });

        if (!merchant) throw new CustomError(RESPONSE_CODES.BAD_GATEWAY, RESPONSE_MESSAGES.UNAUTHORIZED);

        merchant = JSON.parse(JSON.stringify(merchant));
        // convert sequelize object to plain object 
        req.merchant = merchant;
        next();
    } catch (error) {
        console.log('Error while verifying merchant token:', error);
        next(error);
    }
}

module.exports = { merchantAuth, influencerAuth };