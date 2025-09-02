const db = require("../models/index");
const codeGeneration = require("../helpers/codeGeneration");
const influencerValidator = require("../helpers/validations/influencer-validator");
const { RESPONSE_CODES, RESPONSE_MESSAGES } = require("../helpers/errors/ResponseCodes")
const CustomError = require("../helpers/errors/CustomErrors");
const generateToken = require("../helpers/generateToken");
const bcrypt = require("bcrypt");

/**
 * 
 * @param {object} influencerData
 * @returns {Boolean} true
 * 
 */

const influencerService = {};
influencerService.register = async (influencerData) => {
    try {
        const { name, email, password } = influencerData;

        influencerValidator.validateRegistration(influencerData);
        const existingUser = await db.Influencer.findOne({ where: { email } });
        if (existingUser) {
            throw new CustomError(RESPONSE_CODES.BAD_REQUEST, "User with this email already exists.");
        }

        const influencer_code = await codeGeneration(8);
        await db.Influencer.create({
            influencer_name: name,
            email,
            password,
            influencer_code
        });

    } catch (error) {
        console.log(error)
        throw error;
    }
};

/**
 * 
 * @param {Loginobj} credentials 
 * @returns 
 */

influencerService.login = async (credentials) => {
    try {

        influencerValidator.validateLogin(credentials);
        const { email, password } = credentials;

        const user = await db.Influencer.findOne({ where: { email } });
        if (!user) {
            throw new CustomError(RESPONSE_CODES.UNAUTHORIZED, "Invalid email or password.");
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new Error("Password does not match.");
        }

        const token = await generateToken({ email: user.email });
        return { name: user.influencer_name, message: "Login successful!", token };
    } catch (error) {
        console.log(error)
        throw error;
    }
};

influencerService.getInfluencer = async () => {
    try {
        const influencers = await db.Influencer.findAll({
            attributes: { exclude: ["password", "createdAt", "updatedAt"] }
        });
        return influencers;
    } catch (error) {
        throw error;
    }
}

influencerService.getInfluencerDashboard = async (influencerId) => {

    if (!influencerId) throw new CustomError(RESPONSE_CODES.BAD_REQUEST, RESPONSE_MESSAGES.BAD_REQUEST)

    const { ReferralLink, RewardTracking, OrderItem, Product, Order } = db

    try {
        const totalLinks = await ReferralLink.count({
            where: { influencer_id: influencerId }
        });

        const totalOrders = await OrderItem.count({
            include: [
                {
                    model: RewardTracking,
                    as: 'rewardTracking',
                    include: {
                        model: ReferralLink,
                        as: 'referralLink',
                        where: { influencer_id: influencerId },
                        required: true
                    },
                    required: true
                }
            ],
            distinct: true,
            col: 'order_id'
        });

        const totalRevenue = await RewardTracking.findAll({
            include: [
                {
                    model: ReferralLink,
                    as: 'referralLink',
                    where: { influencer_id: influencerId },
                    attributes: []
                },
                {
                    model: OrderItem,
                    as: 'orderItem',
                    attributes: ['quantity', 'total_price'],
                    include: [
                        {
                            model: Product,
                            as: 'product',
                            attributes: ['product_price']
                        }
                    ]
                }
            ],
            attributes: ['commission'],
            raw: true
        });

        const calculatedRevenue = totalRevenue.reduce((sum, tracking) => {
            const totalPrice = tracking['orderItem.total_price'] || 0;
            return sum + (parseFloat(tracking.commission) * parseFloat(totalPrice)) / 100;
        }, 0);

        return {
            totalLinks,
            totalOrders,
            totalRevenue: calculatedRevenue.toFixed(2)
        };
    } catch (error) {
        console.error('Error fetching influencer dashboard:', error);
        throw error;
    }
};
influencerService.getInfluencerOrders = async (influencerId, filters = {}) => {
    try {
        const { search = "", months, page = 1 } = filters;
        const limit = 10;
        const offset = (parseInt(page) - 1) * limit;

        const whereCondition = {};

        if (search) {
            whereCondition[db.Sequelize.Op.or] = [
                { order_number: { [db.Sequelize.Op.like]: `%${search}%` } },
                { '$store.store_name$': { [db.Sequelize.Op.like]: `%${search}%` } }
            ];
        }

        if (months) {
            const currentDate = new Date();
            const pastDate = new Date();
            pastDate.setMonth(currentDate.getMonth() - parseInt(months, 10));

            whereCondition.createdAt = { [db.Sequelize.Op.between]: [pastDate, currentDate] };
        }

        const { count, rows: orders } = await db.Order.findAndCountAll({
            attributes: ['order_number', ['createdAt', 'orderDate']],
            where: whereCondition,
            include: [
                {
                    model: db.Store,
                    as: 'store',
                    attributes: ['store_name']
                },
                {
                    model: db.OrderItem,
                    as: 'orderItems',
                    attributes: ['total_price'],
                    required: true,
                    include: [
                        {
                            model: db.RewardTracking,
                            as: 'rewardTracking',
                            attributes: ['commission'],
                            required: true,
                            include: [
                                {
                                    model: db.ReferralLink,
                                    as: 'referralLink',
                                    where: { influencer_id: influencerId },
                                    attributes: []
                                }
                            ]
                        }
                    ]
                }
            ],
            limit,
            offset,
            subQuery: false,
            raw: false
        });

        const groupedOrders = orders.map(order => ({
            orderNumber: order.order_number,
            storeName: order.store?.store_name,
            orderDate: new Date(order.dataValues.orderDate).toLocaleDateString(),
            totalReward: order.orderItems.reduce((total, item) => {
                const totalPrice = parseFloat(item.total_price || 0);
                const commission = parseFloat(item.rewardTracking?.commission || 0);
                return total + (totalPrice * commission) / 100;
            }, 0),
        }));

        return {
            orders: groupedOrders,
            totalPages: Math.ceil(count / limit)
        };

    } catch (error) {
        console.error('Error fetching influencer orders:', error);
        throw error;
    }
};

module.exports = influencerService;