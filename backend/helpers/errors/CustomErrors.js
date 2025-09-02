class CustomError extends Error {
    constructor(statusCode = 500, message, actualError) {
        super();

        // assigning the error class name in custom error
        this.name = this.constructor.name;

        if (!message) {
            message = 'Something went wrong. Please try again later.';
        }
        //else assign the message to the custom error
        this.message = message;
        this.statusCode = statusCode;
        if (actualError) {
            this.actualError = actualError;
        }
    }
}

module.exports = CustomError;