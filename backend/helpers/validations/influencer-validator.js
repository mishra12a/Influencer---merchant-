const CustomError = require("../errors/CustomErrors");

class InfluencerValidator {
    static validateRegistration(userData) {
        const { name, email, password } = userData;

        if (!name || !email || !password) {
            throw new CustomError(400, "All fields are required.");
        }

        if (typeof name !== 'string' || !name.trim()) {
            throw new CustomError(400, "Invalid influencer name.");
        }

        if (!email.includes("@") || !email.includes(".")) {
            throw new CustomError(400, "Invalid email format.");
        }
    }

    static validateLogin(credentials) {
        const { email, password } = credentials;

        if (!email || !password) {
            throw new CustomError(400, "Both email and password are required.");
        }

        if (!email.includes("@") || !email.includes(".")) {
            throw new CustomError(400, "Invalid email format.");
        }
    }
}

module.exports = InfluencerValidator;
