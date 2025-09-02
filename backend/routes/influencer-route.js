const influencer = require("../controllers/influencer-controller");


module.exports = app => {
    let router = require("express").Router();
    router.post('/auth/influencer/register', influencer.register);
    router.post('/auth/influencer/login', influencer.login);
    router.get('/api/merchant/influencer-detail', influencer.influencerDetails);
    router.get('/api/influencer/influencer-dashboard', influencer.influencerDashboard);
    router.get('/api/influencer/influencer-orders', influencer.influencerOrders);
    app.use('/', router);
};
