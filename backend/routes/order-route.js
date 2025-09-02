const orderController = require("../controllers/order-controller");

module.exports = app => {
    let router = require("express").Router();
    router.get('/api/merchant/order', orderController.orderDetails);
    router.post('/order', orderController.createorder);
    router.get("/api/influencer/orders", orderController.getInfluencerOrders);
    app.use('/', router);
};

