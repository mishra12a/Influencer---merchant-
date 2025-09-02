const jwt = require('jsonwebtoken');
const CONFIG = require('../config');
const CustomError = require('./errors/CustomErrors');
const { RESPONSE_CODES, RESPONSE_MESSAGES } = require('./errors/ResponseCodes');


/**
 * 
 * @param {String} token
 * @returns {Object} payload
 */
const verifyToken = async (token) => {
    return new Promise((resolve, reject) => {
        jwt.verify(token, CONFIG.JWT_SECRET, (error, payload) => {
            if (error) {
                console.log('jwt error: ', error);
            }
            if (error instanceof jwt.TokenExpiredError) {
                reject(new CustomError(RESPONSE_CODES.UNAUTHORIZED, "Token expired"));
            }
            if (error instanceof jwt.JsonWebTokenError) {
                reject(new CustomError(RESPONSE_CODES.NOT_ACCEPTABLE, "Invalid token"));
            }
            if (error) {
                reject(new CustomError(RESPONSE_CODES.ACCESS_DENIED, "Invalid User"));
            }
            resolve(payload);
        });
    });
}

module.exports = verifyToken;
