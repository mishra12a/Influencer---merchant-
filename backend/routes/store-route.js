const { merchantRegister, merchantLogin, merchantDashboard } = require('../controllers/store-controller');

module.exports = app => {
    let router = require("express").Router();
    router.post('/auth/store/register', merchantRegister);
    router.post('/auth/store/login', merchantLogin);
    router.get('/api/merchant/merchant-dashboard', merchantDashboard);
    router.put('/')


    app.use('/', router);

};
