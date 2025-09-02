const jwt = require('jsonwebtoken');
const CONFIG = require('../config');

/**
 * 
 * @param {Object} payload
 * @param {String} expiresIn
 * @returns {String} token
 */
const generateToken = async (payload, expiresIn = '1d') => {
    return jwt.sign(payload, CONFIG.JWT_SECRET, { expiresIn: expiresIn });
}

module.exports = generateToken;
