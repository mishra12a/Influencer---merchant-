const CustomError = require('../helpers/errors/CustomErrors');
const { UniqueConstraintError, ValidationError, ForeignKeyConstraintError, DatabaseError } = require('sequelize');
const { MulterError } = require('multer');

const { RESPONSE_CODES } = require('../helpers/errors/ResponseCodes');

const exceptionHandling = (error, req, res, next) => {
    if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
            message: error.message
        });
    }
    if (error instanceof UniqueConstraintError) {
        return res.status(RESPONSE_CODES.BAD_REQUEST).json({
            message: 'A record with this value already exists.',
        });
    }

    if (error instanceof ValidationError) {
        return res.status(RESPONSE_CODES.BAD_REQUEST).json({
            message: error.message.split(':')[1] || 'Validation error.',
        });
    }

    if (error instanceof ForeignKeyConstraintError) {
        return res.status(RESPONSE_CODES.BAD_REQUEST).json({
            message: 'Foreign key constraint failed.',
            errors: error.errors ? error.errors.map(err => err.message) : []
        });
    }

    if (error instanceof DatabaseError) {
        return res.status(RESPONSE_CODES.SERVER_ERROR).json({
            message: 'Database error occurred.',
            error: error.message
        });
    }

    if (error instanceof MulterError) {
        return res.status(RESPONSE_CODES.BAD_REQUEST).json({
            message: 'File upload error.',
            error: error.message
        });
    }
    console.log(error)
    return res.status(RESPONSE_CODES.SERVER_ERROR).json({
        message: 'Something went wrong. Please try again later.'
    });
}


module.exports = exceptionHandling;