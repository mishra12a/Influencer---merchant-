const db = require('../models/index');
const CustomError = require("../helpers/errors/CustomErrors");
const ProductValidator = require('../helpers/validations/product-validator');
const { RESPONSE_CODES } = require("../helpers/errors/ResponseCodes")
const codeGeneration = require('../helpers/codeGeneration')
const path = require('path');
const fs = require('fs').promises;
const { getPagination, paginationObject } = require("../helpers/pagination");
const { Op } = db.Sequelize;
const productService = {};
const axios = require('axios');

// Utility function to delete a file safely
const deleteFile = async (filePath) => {
    if (!filePath) return;
    try {
        await fs.unlink(filePath);
        console.log(`File deleted successfully: ${filePath}`);
    } catch (error) {
        console.error(`Failed to delete file: ${filePath}`, error);
    }
};

// Utility function for file operations (move file)
const moveFile = async (oldPath, newPath) => {
    try {
        await fs.rename(oldPath, newPath);
        console.log(`File moved successfully: ${oldPath} to ${newPath}`);
    } catch (error) {
        console.error(`Failed to move file: ${oldPath} to ${newPath}`, error);
        throw new CustomError(RESPONSE_CODES.INTERNAL_SERVER_ERROR, "File operation failed");
    }
};

// Helper function to parse and validate product data
const validateProductData = (product, isNew = false) => {
    const parsedProductPrice = parseFloat(product.product_price);
    const parsedProductQuantity = parseInt(product.product_quantity, 10);
    const parsedCommission = parseFloat(product.commission);

    try {
        ProductValidator.validateProduct({
            ...product,
            product_price: parsedProductPrice,
            product_quantity: parsedProductQuantity,
            commission: parsedCommission,
            isNew
        });

        return {
            parsedProductPrice,
            parsedProductQuantity,
            parsedCommission
        };
    } catch (error) {
        throw error;
    }
};

/**
 * 
 * @param {productObj} product 
 * @returns {Boolean} true
*/
productService.create = async (product, store_id) => {
    const { product_name, product_description, product_price, product_quantity, unique_code, commission, product_image } = product
    try {
        if (!product_name || !product_description || !product_price || !product_quantity || !unique_code || !commission || !product_image) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Provide all product details")
        }

        const { parsedProductPrice, parsedProductQuantity, parsedCommission } = validateProductData(product, true);

        // Generate product code from codeGeneration helper function 
        const genratedCode = codeGeneration(8)

        await db.Product.create({
            store_id,
            product_name: product_name,
            product_description: product_description,
            product_price: parsedProductPrice,
            product_quantity: parsedProductQuantity,
            product_code: genratedCode,
            unique_code,
            commission: parsedCommission,
            product_image
        });

        console.log("Product created successfully.");
        return true;
    } catch (error) {
        console.error("Error in productService.create:", error);
        // Delete the uploaded file if an error occurs
        try {
            if (product_image) {
                const fileToDelete = path.join(__dirname, '..', "uploads", path.basename(product_image));
                await deleteFile(fileToDelete);
            }
        } catch (err) {
            console.error("Error while deleting file:", err);
        }
        throw error;
    }
};

/**
 * @param {Number} id (merchant's id)
 * @param {Number} page 
 * @param {Number} limit 
 * @description get all product of merchant's store
 */
productService.get = async (id, page = 1, limit = 10, search = '') => {
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    where.store_id = id;

    if (search) {
        where.product_name = { [Op.like]: `%${search}%` };
    }
    try {
        return await db.Product.findAndCountAll({
            where: where,
            attributes: { exclude: ['store_id', 'createdAt', 'updatedAt', 'deletedAt'] },
            limit: parseInt(limit),
            offset: offset,
            order: [['id', 'DESC']]
        })
    } catch (error) {
        throw error
    }
}


//     try {
//         const url = `https://${shop}/admin/api/2024-10/products.json?limit=250`;

//         const response = await axios.get(url, {
//             headers: {
//                 'X-Shopify-Access-Token': accessToken,
//                 'Content-Type': 'application/json'
//             }
//         });

//         const dataToBeReturned = response.data.products.map((product) => {
//             return {
//                 store_id: 1, // for now only
//                 // else we can get it like this
//                 // store_id: (db.Store.findOne({ where: { store_name: product.vendor } })).id,
//                 product_name: product.title,
//                 product_description: product.variants[0].title,
//                 product_price: product.variants[0].price,
//                 product_quantity: product.variants[0].inventory_quantity,
//                 // product_code: // automatic
//                 unique_code: product.id,
//                 // commission: // default to 0
//                 product_image: product.image?.src || null,
//                 createdAt: product.created_at,
//                 updatedAt: product.updated_at
//             }
//         })

//         return dataToBeReturned;
//     } catch (error) {
//         console.error('Error in getShopifyProducts:', error.response ? error.response.data : error.message);
//         throw error;
//     }
// };

productService.getShopifyProducts = async (argOjb) => {
    try {
        const url = `https://${argOjb.shop}/admin/api/2024-10/graphql.json`;

        let cursorQuery = "";
        const firstOrLast = argOjb.direction === "next" ? "first" : "last";
        if (argOjb.cursor) {
            cursorQuery = argOjb.direction === "next" 
                ? `,after: "${argOjb.cursor}"`
                : `,before: "${argOjb.cursor}"`;
        }

        let searchQuery = argOjb.search ? `title:${argOjb.search}*` : "";

        if (argOjb.minPrice || argOjb.maxPrice) {
            if(searchQuery) searchQuery += " AND ";
            if (argOjb.minPrice) searchQuery += `price:>=${argOjb.minPrice}`;
            if (argOjb.maxPrice) {
                if (argOjb.minPrice) searchQuery += " AND ";
                searchQuery += `price:<=${argOjb.maxPrice}`;
            }
        }

        const graphqlQuery = {
            query: `
            query getAllProducts($search: String!) {
                products(${firstOrLast}: 10, query: $search ${cursorQuery}) {
                    edges {
                        cursor
                        node {
                            id
                            title
                            vendor
                            createdAt
                            updatedAt
                            images(first: 1) { 
                                edges { 
                                    node { src } 
                                } 
                            }
                            variants(first: 1) {
                                edges {
                                    node {
                                        id
                                        title
                                        price
                                        inventoryQuantity
                                    }
                                }
                            }
                        }
                    }
                    pageInfo {
                        hasNextPage
                        hasPreviousPage
                        startCursor
                        endCursor
                    }
                }
            }
                
            `,
            variables: {
                search: searchQuery
            }
        };
        console.log('graphqlQuery:', graphqlQuery);

        const response = await axios.post(url, graphqlQuery, {
            headers: {
                'X-Shopify-Access-Token': argOjb.accessToken,
                'Content-Type': 'application/json'
            },
        });
        console.log('response:', JSON.stringify(response.data));
        if (!response.data ||  !response.data.data.products) {
            throw new Error('Invalid response from Shopify');
        }

        const productsData = response.data.data.products;
        let products = productsData.edges.map(({ node }) => ({
            store_id: 1, 
            product_name: node.title,
            product_description: node.variants.edges[0]?.node.title || "No description available",
            product_price: node.variants.edges[0]?.node.price || "0.00",
            product_quantity: node.variants.edges[0]?.node.inventoryQuantity || 0,
            unique_code: node.id.split('/').pop(),
            commission: 0,
            product_image: node.images.edges[0]?.node.src || null,
            createdAt: node.createdAt,
            updatedAt: node.updatedAt,
            variant_id: node.variants.edges[0]?.node.id.split('/').pop()
        }));
   
        return {
            products,
            pageInfo: productsData.pageInfo,
        };
    } catch (error) {
        console.error('Error in getShopifyProducts:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * @param {Number} id (Product's id)
 * @description get single product by id
 */
productService.getSingle = async (id) => {
    try {
        return await db.Product.findByPk({
            where: { id },
            attributes: { exclude: ['createdAt', 'updatedAt'] }
        })
    } catch (error) {
        throw error
    }
}

productService.getAllProducts = async ({ page = paginationObject.page, limit = paginationObject.limit, search = '', minPrice, maxPrice }) => {
    const offset = (page - 1) * limit;
    const where = {};

    if (search) {
        where.product_name = { [Op.like]: `%${search}%` };
    }

    if (minPrice || maxPrice) {
        where.product_price = {};
        if (minPrice) where.product_price[Op.gte] = minPrice;
        if (maxPrice) where.product_price[Op.lte] = maxPrice;
    }

    const { count, rows } = await db.Product.findAndCountAll({
        where,
        limit,
        offset,
        order: [['id', 'DESC']]
    });

    return {
        products: rows,
        pagination: getPagination({ total: count, limit, page })
    };
};

/**
 * @param {Number} id (product id)
 * @param {productObj} product
 * @description update a product
 */
productService.update = async (id, product) => {
    if (!id) {
        throw new CustomError(RESPONSE_CODES.NOT_FOUND, "Product id not found!");
    }

    const productToUpdate = await db.Product.findOne({ where: { id } });

    if (!productToUpdate) {
        throw new CustomError(RESPONSE_CODES.NOT_FOUND, "Product not found!");
    }

    let oldFileOldPath, oldFileNewPath, newFilePath;

    if (product.product_image) {
        oldFileOldPath = path.join(__dirname, '..', 'uploads', path.basename(productToUpdate.product_image));
        oldFileNewPath = path.join(__dirname, '..', 'temp', path.basename(productToUpdate.product_image));
        newFilePath = path.join(__dirname, '..', 'uploads', path.basename(product.product_image));
    }

    try {
        let isNew;
        if (!product.product_image) {
            isNew = false;
        } else {
            isNew = true;
        }

        const validatedData = validateProductData(product, isNew);
        const parsedProductPrice = validatedData.parsedProductPrice;
        const parsedProductQuantity = validatedData.parsedProductQuantity;
        const parsedCommission = validatedData.parsedCommission;

        const updateData = {
            product_name: product.product_name,
            product_description: product.product_description,
            product_price: parsedProductPrice,
            product_quantity: parsedProductQuantity,
            unique_code: product.unique_code,
            commission: parsedCommission,
        };

        // Move the uploaded file to temp folder if product image is updated
        if (product.product_image) {
            // create temp directory if not exists
            await fs.mkdir(path.join(__dirname, '..', 'temp'), { recursive: true });
            await moveFile(oldFileOldPath, oldFileNewPath);
            updateData.product_image = product.product_image;
        }

        // Update product in database
        await productToUpdate.update(updateData);

        // delete old file from temp folder if product image is updated
        if (product.product_image) {
            await deleteFile(oldFileNewPath);
        }

        return true;
    } catch (error) {
        console.error("Error in productService.update:", error);
        // Delete the uploaded file if an error occurs
        if (product.product_image) {
            await deleteFile(newFilePath);
            // Move the file back to uploads folder
            await moveFile(oldFileNewPath, oldFileOldPath);
        }
        throw error;
    }
};

/**
 * @param {Number} id (product id)
 * @description delete a product
*/
productService.delete = async (id) => {
    try {
        const product = await db.Product.findOne({
            where: { id }
        });
        if (!product) throw new CustomError(RESPONSE_CODES.NOT_FOUND, "Product not found!");

        // Delete the product image file if it exists
        if (product.product_image) {
            const filePath = path.join(__dirname, '..', 'uploads', path.basename(product.product_image));
            await deleteFile(filePath);
        }
        // Delete the product from database
        await product.destroy();
    } catch (error) {
        throw error;
    }
};

productService.post = async (productData) => {
    try {
        const { unique_code } = productData;

        const existingProduct = await db.Product.findOne({ where: { unique_code } });

        if (existingProduct) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Product already exists.");
        }

        await db.Product.create(productData);
    } catch (error) {
        throw error;
    }
};



module.exports = productService