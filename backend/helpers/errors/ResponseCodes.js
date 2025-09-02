class ResponseCodes {
    static RESPONSE_CODES = {
        SUCCESS: 200,
        CREATED: 201,
        DELETED: 204,
        BAD_REQUEST: 400,
        UNAUTHORIZED: 401,
        ACCESS_DENIED: 403,
        NOT_FOUND: 404,
        NOT_ACCEPTABLE: 406,
        TIMEOUT: 408,
        CONFLICT: 409,
        LARGE_PAYLOAD: 413,
        UNPROCESSABLE_ENTITY: 422,
        TOO_MANY_REQUESTS: 429,
        SERVER_ERROR: 500,
        BAD_GATEWAY: 502,
        SERVICE_UNAVAILABLE: 503,
        GATEWAY_TIMEOUT: 504
    }

    static RESPONSE_MESSAGES = {
        SUCCESS: 'Success',
        ALL_FIELDS_REQUIRED: "All fields are required",
        CREATED: 'Created Successfully',
        UPDATED: 'Updated Successfully',
        DELETED: 'Deleted Successfully',
        NOT_FOUND: 'Not Found',
        BAD_REQUEST: 'Bad Request',
        ACCESS_DENIED: 'Access Denied / Unauthorized',
        BAD_GATEWAY: 'Requested Method is not allowed',
        TIMEOUT: 'Request Timeout',
        LARGE_PAYLOAD: 'Payload is too large',
        SERVER_ERROR: 'Internal Server Error',
        MISSING_BODY: 'Required values are missing in the request body',
        FILE_ERROR: 'Error in file Processing',
        NOT_ACCEPTABLE: 'Not Acceptable',
        EMAIL_ALREADY_EXISTS: 'Email already exists',
        TOO_MANY_REQUESTS: 'Too many requests, Please try again later',
        ALREADY_EXISTS: 'Already Exists',
        PASSWORD: {
            NOT_SAME: 'Password and Confirm Password should be same',
            INVALID: 'Invalid Password',
        },
        UNAUTHORIZED: 'Failed to authenticate. The reason could be invalid/expired token or invalid credentials',
    }

    static RESPONSES = {
        SUCCESS: {
            status: this.RESPONSE_CODES.SUCCESS,
            message: this.RESPONSE_MESSAGES.SUCCESS
        },
        CREATED: {
            status: this.RESPONSE_CODES.CREATED,
            message: this.RESPONSE_MESSAGES.CREATED
        },
        UPDATED: {
            status: this.RESPONSE_CODES.SUCCESS,
            message: this.RESPONSE_MESSAGES.UPDATED
        },
        DELETED: {
            status: this.RESPONSE_CODES.DELETED,
            message: this.RESPONSE_MESSAGES.DELETED
        },
        NOT_FOUND: {
            status: this.RESPONSE_CODES.NOT_FOUND,
            message: this.RESPONSE_MESSAGES.NOT_FOUND
        },
        BAD_REQUEST: {
            status: this.RESPONSE_CODES.BAD_REQUEST,
            message: this.RESPONSE_MESSAGES.BAD_REQUEST
        },
        ACCESS_DENIED: {
            status: this.RESPONSE_CODES.ACCESS_DENIED,
            message: this.RESPONSE_MESSAGES.ACCESS_DENIED
        },
        BAD_GATEWAY: {
            status: this.RESPONSE_CODES.BAD_GATEWAY,
            message: this.RESPONSE_MESSAGES.BAD_GATEWAY
        },
        UNPROCESSABLE_ENTITY: {
            status: this.RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            message: this.RESPONSE_MESSAGES.MISSING_BODY
        },
        NOT_ACCEPTABLE: {
            status: this.RESPONSE_CODES.NOT_ACCEPTABLE,
            message: this.RESPONSE_MESSAGES.NOT_ACCEPTABLE
        },
        TIMEOUT: {
            status: this.RESPONSE_CODES.TIMEOUT,
            message: this.RESPONSE_MESSAGES.TIMEOUT
        },
        LARGE_PAYLOAD: {
            status: this.RESPONSE_CODES.LARGE_PAYLOAD,
            message: this.RESPONSE_MESSAGES.LARGE_PAYLOAD
        },
        SERVER_ERROR: {
            status: this.RESPONSE_CODES.SERVER_ERROR,
            message: this.RESPONSE_MESSAGES.SERVER_ERROR
        },
        FILE_ERROR: {
            status: this.RESPONSE_CODES.BAD_GATEWAY,
            message: this.RESPONSE_MESSAGES.FILE_ERROR
        },
        ALREADY_EXISTS: {
            status: this.RESPONSE_CODES.CONFLICT,
            message: this.RESPONSE_MESSAGES.ALREADY_EXISTS
        },
        EMAIL_ALREADY_EXISTS: {
            status: this.RESPONSE_CODES.CONFLICT,
            message: this.RESPONSE_MESSAGES.EMAIL_ALREADY_EXISTS
        },
        SOMETHING_WENT_WRONG: {
            status: this.RESPONSE_CODES.SERVER_ERROR,
            message: this.RESPONSE_MESSAGES.SERVER_ERROR
        },
        TOO_MANY_REQUESTS: {
            status: this.RESPONSE_CODES.TOO_MANY_REQUESTS,
            message: this.RESPONSE_MESSAGES.TOO_MANY_REQUESTS
        },
        UNAUTHORIZED: {
            status: this.RESPONSE_CODES.UNAUTHORIZED,
            message: this.RESPONSE_MESSAGES.UNAUTHORIZED
        },
        PASSWORD: {
            NOT_SAME: {
                status: this.RESPONSE_CODES.BAD_REQUEST,
                message: this.RESPONSE_MESSAGES.PASSWORD.NOT_SAME
            },
            INVALID: {
                status: this.RESPONSE_CODES.BAD_REQUEST,
                message: this.RESPONSE_MESSAGES.PASSWORD.INVALID
            }
        }
    }
}

module.exports = ResponseCodes;
