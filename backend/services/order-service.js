const db = require("../models/index");
const CustomError = require("../helpers/errors/CustomErrors");
const { RESPONSE_CODES } = require("../helpers/errors/ResponseCodes");
const axios = require("axios")
const orderService = {};

orderService.get = async (store_id, filters = {}) => {
    const { page = 1, search = "" } = filters;

    const limit = 5;
    const offset = (parseInt(page) - 1) * limit;

    try {
        const whereCondition = { store_id };
       
        if (search) {
            whereCondition[db.Sequelize.Op.or] = [
                { order_number: { [db.Sequelize.Op.like]: `%${search}%` } },
            ];
        }

        const { count, rows: orders } = await db.Order.findAndCountAll({
            where: whereCondition,
            attributes: { exclude: ["id", "updatedAt","store_id"] },
            limit,
            offset
        });

        return {
            orders,
            totalPages: Math.ceil(count / limit)
        };
    } catch (error) {
        throw error;
    }
};

orderService.getInfluencer = async (influencerId) => {
    try {
        const orders = await db.Order.findAll({
            where: { id: influencerId }
        });

        return orders;
    } catch (error) {
        throw error;
    }
};

orderService.createorderservice = async ({ productId, storeId, referral_link, quantity }) => {
    const product = await db.Product.findOne({ where: { id: productId } });    
    if (!product) {
        throw new CustomError(RESPONSE_CODES.NOT_FOUND, "Product not found.");
    }
    if (product.product_quantity < quantity) {
        throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Not enough stock available.");
    }
    if (product.variant_id) {
        return await createShopifyDraftOrder(product.variant_id, quantity);
    } else {
        return await createNormalOrder(product, storeId, quantity, referral_link);
    }
};
const createNormalOrder = async (product, storeId, quantity, referral_link) => {
    const total_price = product.product_price * quantity;

    const order = await db.Order.create({
        order_number: `ORD-${Date.now()}`,
        store_id: storeId,
        total_price: total_price,
        status: 'completed' 
    });

    const orderItem = await db.OrderItem.create({
        order_id: order.id,
        product_id:product.id,
        quantity,
        total_price: total_price
    });
   
    await db.Product.update(
        { product_quantity: product.product_quantity - quantity }, 
        { where: { id: product.id } }
    );
    const referral = await db.ReferralLink.findOne({
        where:{referral_link}
    })
    if (referral) {
        await db.RewardTracking.create({
            referral_link_id: referral.id,
            order_item_id: orderItem.id,
            commission: product.commission
        });
    }
    const createdOrder = await db.Order.findOne({
        where: { id: order.id },
        include: [
            {
                model: db.OrderItem,
                as: "orderItems" 
            }
        ]
    });

    return createdOrder;
};
const createShopifyDraftOrder = async (variant_id, quantity) => {
   shop = process.env.SHOP
    accessToken = process.env.ACCESSTOKEN
    const url = `https://${shop}/admin/api/2024-01/graphql.json`;

    const graphqlQuery = {
        query: `
        mutation createDraftOrder($input: DraftOrderInput!) {
            draftOrderCreate(input: $input) {
                draftOrder {
                    id
                    invoiceUrl
                    status
                }
                userErrors {
                    field
                    message
                }
            }
        }`,
        variables: {
            input: {
                lineItems: [
                    {
                        variantId: `gid://shopify/ProductVariant/${variant_id}`,
                        quantity: quantity
                    }
                ]
            }
        }
    };

    const response = await axios.post(url, graphqlQuery, {
        headers: {
            "X-Shopify-Access-Token": accessToken,
            "Content-Type": "application/json"
        }
    });

    const data = response.data;
    
    if (data.errors || data.data.draftOrderCreate.userErrors.length > 0) {
        throw new CustomError(400, "Failed to create Shopify Draft Order.");
    }

    return data.data.draftOrderCreate.draftOrder;
};


module.exports = orderService;
