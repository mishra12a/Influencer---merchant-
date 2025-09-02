const db = require('../models');
const StoreValidator = require('../helpers/validations/store-validator');
const generateToken = require('../helpers/generateToken');
const { RESPONSE_CODES, RESPONSE_MESSAGES } = require('../helpers/errors/ResponseCodes');
const bcrypt = require('bcrypt');
const CustomError = require('../helpers/errors/CustomErrors');

const storeService = {}

/**
 * 
 * @param {storeObj} store
 * @description Register a store
 * @returns {Boolean} true
 */
storeService.register = async (store) => {
    try {
        // Validate the store before proceeding
        StoreValidator.validateRegistration(store);
        const { store_name, domain, merchant_name, merchant_email, password } = store;

        await db.Store.create({
            store_name,
            domain,
            merchant_name,
            merchant_email,
            password
        });

    } catch (error) {
        throw error;
    }
}

/**
 * 
 * @param {storeLoginObj} login
 * @returns {Object} token & instance of store (if store is found) in object
 */
storeService.login = async (login) => {
    try {
        // Validate the login before proceeding
        StoreValidator.validateLogin(login);
        const { merchant_email, password } = login;

        const store = await db.Store.findOne({
            where: {
                merchant_email
            }
        });

        // validate if store exists
        if (!store) throw new CustomError(RESPONSE_CODES.NOT_FOUND, "Store not found!");

        // validate password
        if (!bcrypt.compareSync(password, store.password)) throw new CustomError(RESPONSE_CODES.BAD_REQUEST, RESPONSE_MESSAGES.PASSWORD.INVALID);

        // generate token
        const token = await generateToken({ merchant_email });
        return { token, store };
    } catch (error) {
        throw error;
    }
}

storeService.getMerchantDashboard = async (store_id) => {
    if (!store_id) throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "Store ID is required.");

    try {
        const totalProducts = await db.Product.count({
            where: { store_id }
        })

        const totalOrders = await db.Order.count({
            where: { store_id }
        })

        const grossSales = await db.Order.sum('total_price', {
            where: { store_id }
        })
        
        const allOrders = await db.Order.findAll({
            where: { store_id },
            attributes: ['id', 'total_price', 'updatedAt'],
            order: [['id', 'DESC']],
        })

        const orderWithCommission = await db.RewardTracking.findAndCountAll({
            attributes: ['id', 'commission', 'updatedAt', 'order_item_id'],
            include: {
                model: db.OrderItem,
                as: 'orderItem',
                attributes: ['total_price', 'quantity', 'updatedAt', 'order_id'],
                required: true,
                include: {
                    model: db.Product,
                    as: 'product',
                    attributes: ['commission', 'store_id', 'product_name'],
                    where: { store_id },
                    required: true,
                }
            },
            order: [['updatedAt', 'DESC']]
        })

        // console.log('orderWithCommision:', orderWithCommission);

        return {
            totalProducts,
            totalOrders,
            grossSales,
            allOrders,
            orderWithCommissionCount: orderWithCommission.count,
            orderWithCommissionRows: orderWithCommission.rows.map((row) => {
                const totalPrice = parseFloat(row?.orderItem?.total_price) || 0;
                const commissionPercentage = parseFloat(row?.commission) || 0;

                const totalCommission = (totalPrice * commissionPercentage) / 100;

                return {
                    id: row.id,
                    order_item_id: row.order_item_id,
                    order_id: row.orderItem.order_id,
                    commissionGiven: totalCommission.toFixed(2),
                    // lastUpdated: row.updatedAt,
                };
            })
        }
    } catch (error) {
        console.log('Error while fetching merchant dashboard:', error);
        throw error;
    }
}

module.exports = storeService;