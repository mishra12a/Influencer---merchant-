const { RESPONSE_CODES, RESPONSE_MESSAGES } = require('../helpers/errors/ResponseCodes');
const storeService = require('../services/store-service');

const merchantRegister = async (req, res, next) => {
    try {
        await storeService.register(req.body);

        return res.status(RESPONSE_CODES.CREATED).json({
            message: `${RESPONSE_MESSAGES.CREATED}: ${req.body.store_name} has been registered successfully for merchant named ${req.body.merchant_name}.`
        });

    } catch (error) {
        console.log('Error while registering merchant:', error);
        next(error);
    }
}

const merchantLogin = async (req, res, next) => {
    try {
        const { token, store } = await storeService.login(req.body);

        return res.status(RESPONSE_CODES.SUCCESS).json({
            message: `${RESPONSE_MESSAGES.SUCCESS}: ${store.store_name} has been logged in successfully.`,
            data: { token }
        });

    } catch (error) {
        console.log('Error while logging in merchant:', error);
        next(error);
    }
}

const merchantDashboard = async (req, res, next) => {
    try {
        const { totalProducts, totalOrders, grossSales,allOrders, orderWithCommissionCount, orderWithCommissionRows } = await storeService.getMerchantDashboard(req.merchant.id);
        
        return res.status(RESPONSE_CODES.SUCCESS).json({
            message: RESPONSE_MESSAGES.SUCCESS,
            data: {
                totalProducts,
                totalOrders,
                grossSales,
                allOrders,
                orderWithCommissionCount,
                orderWithCommissionRows
            }
        });
    } catch (error) {
        console.log('Error while fetching merchant dashboard:', error);
        next(error);
    }
}

module.exports = {
        merchantRegister,
        merchantLogin,
        merchantDashboard
    };
