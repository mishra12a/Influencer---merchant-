const CustomError = require('../errors/CustomErrors');
const { RESPONSE_CODES } = require('../errors/ResponseCodes');

class StoreValidator {
    /**
     * 
     * @param {storeObj} store
     * @description Validate all store's fields
     */
    static validateRegistration(store) {
        const { store_name, domain, merchant_name, merchant_email, password } = store;

        // Validate store_name
        if (!store_name || !store_name.trim()) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Store name can't be empty!");
        }

        // Validate domain
        if (!domain || !domain.trim()) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Please provide a domain!");
        }

        // Validate merchant_name
        if (!merchant_name || !merchant_name.trim()) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Please provide a merchant name!");
        }

        // Validate merchant_email
        if (!merchant_email || !merchant_email.trim()) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Please provide an email!");
        }

        // Validate password
        if (!password || !password.trim()) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Please provide a valid password!");
        }
    }

    /**
     * 
     * @param {storeLoginObj} login
     * @description Validate all login's fields
     */
    static validateLogin(login) {
        const { merchant_email, password } = login;

        // Validate merchant_email
        if (!merchant_email || !merchant_email.trim()) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Please provide an email!");
        }

        // Validate password
        if (!password || !password.trim()) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Please provide a password!");
        }
    }
}

module.exports = StoreValidator;
