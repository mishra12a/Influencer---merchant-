const CustomError = require("../helpers/errors/CustomErrors")
const { RESPONSE_CODES, RESPONSE_MESSAGES } = require("../helpers/errors/ResponseCodes")
const productService = require("../services/product-service");
const db = require("../models/index");
const paginationObject = require("../helpers/pagination");
const codeGeneration = require('../helpers/codeGeneration')
const productController = {}

productController.createProduct = async (req, res, next) => {
    try {
        // Extract product data from body
        const productData = req.body;

        // Check if file is uploaded
        if (req.file) {
            productData.product_image = req.file.path; // Save file path
        }

        await productService.create(productData, req.merchant.id);

        return res.status(RESPONSE_CODES.CREATED).json({ status: RESPONSE_CODES.CREATED, message: `Product ${RESPONSE_MESSAGES.CREATED}` })
    } catch (error) {

        next(error);

    }
}

productController.getProducts = async (req, res, next) => {
    const { page, limit, search } = req.query;
    try {
        const { rows, count } = await productService.get(req.merchant.id, page, limit, search)

        return res.status(RESPONSE_CODES.SUCCESS).json({ message: RESPONSE_MESSAGES.SUCCESS, data: { data: rows, total_count: count } })
    } catch (error) {
        next(error)
    }
}

productController.getShopifyProducts = async (req, res, next) => {
    console.log("query...", req.query);
    let { search, cursor, direction, minPrice, maxPrice } = req.query;
    let shop = process.env.SHOP
    let accessToken = process.env.ACCESSTOKEN
    if (!direction) direction = 'next';

    try {
        let { products, pageInfo } = await productService.getShopifyProducts({ search, cursor, direction, shop, minPrice, maxPrice, accessToken });
        console.log('products:', products);
        console.log('pageInfo:', pageInfo);

        return res.status(RESPONSE_CODES.SUCCESS).json({
            message: RESPONSE_MESSAGES.SUCCESS,
            data: products,
            pageInfo,
        });
    } catch (error) {
        if (error.response) {
            console.error('Shopify API Error:', error.response.status, error.response.data);
        } else {
            console.error('Error in getShopifyProducts:', error.message);
        }
        next(error);
    }
};

productController.getAllProducts = async (req, res, next) => {
    try {
        const { page, limit, search, minPrice, maxPrice } = req.query;

        const result = await productService.getAllProducts({
            page: parseInt(page) || undefined,
            limit: parseInt(limit) || undefined,
            search,
            minPrice: minPrice ? parseFloat(minPrice) : undefined,
            maxPrice: maxPrice ? parseFloat(maxPrice) : undefined
        });
        return res.status(RESPONSE_CODES.SUCCESS).json({
            message: RESPONSE_MESSAGES.SUCCESS,
            data: {
                data: result.products,
                total_count: result.pagination.totalRecords,
                pagination: result.pagination
            }
        });
    } catch (error) {

        next(error);
        console.error("ERROR:", error);
    }
};
productController.updateProduct = async (req, res, next) => {
    try {
        const productData = req.body;
        if (req.file) {
            productData.product_image = req.file.path;
        }

        await productService.update(req.params.id, productData);

        return res.status(RESPONSE_CODES.SUCCESS).json({ message: `Product ${RESPONSE_MESSAGES.UPDATED}` })
    } catch (error) {
        next(error)
    }
}

productController.deleteProduct = async (req, res, next) => {
    try {
        await productService.delete(req.params.id)

        return res.status(RESPONSE_CODES.SUCCESS).json({ message: RESPONSE_MESSAGES.DELETED })
    } catch (error) {
        next(error)
    }
}

productController.addProduct = async (req, res, next) => {
    try {
        const { id, store_id, product_name, product_description, product_price, product_quantity, unique_code, commission, product_image, variant_id } = req.body;

        const productData = {
            id,
            store_id,
            product_name,
            product_description,
            product_price: product_price,
            product_quantity,
            product_code: codeGeneration(8),
            unique_code,
            commission,
            product_image,
            variant_id
        };

        await productService.post(productData);

        return res.status(RESPONSE_CODES.CREATED).json({ status: RESPONSE_CODES.CREATED, message: `Product ${RESPONSE_MESSAGES.CREATED}` })
    } catch (error) {
        next(error)
    }
};

module.exports = productController