const CustomError = require('../errors/CustomErrors');
const { RESPONSE_CODES } = require('../errors/ResponseCodes');

class ProductValidator {
    /**
     * 
     * @param {productObj} product 
     * @description Validate all product's fields
     */
    static validateProduct(product) {
        // Validate product_name
        if (!product.product_name || typeof product.product_name !== 'string' || !product.product_name.trim()) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Product name can't be empty!");
        }

        // Validate product_price
        if (product.product_price === undefined || isNaN(product.product_price) || product.product_price < 0) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Price is not valid!");
        }

        // Validate product_quantity
        if (product.product_quantity === undefined || !Number.isInteger(product.product_quantity) || product.product_quantity < 0) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Quantity must be a non-negative integer!");
        }

        // Validate unique_code
        if (!product.unique_code || typeof product.unique_code !== 'string' || !product.unique_code.trim()) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Please provide a unique code!");
        }

        // Validate commission
        if (product.commission !== undefined) {
            const commission = parseFloat(product.commission);
            if (isNaN(commission) || commission < 0 || commission > 100) {
                throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Commission wmust be between 0 and 100!");
            }
        }

        // Validate product_image
        if (product.isNew && (!product.product_image || typeof product.product_image !== 'string' || !product.product_image.trim())) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Please provide a product image!");
        }
    }
}

module.exports = ProductValidator;
