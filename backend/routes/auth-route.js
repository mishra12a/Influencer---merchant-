const authController = require("../controllers/auth-controller.js");


module.exports = app => {
    let router = require("express").Router();
    router.get('/auth/install', authController.auth);
    router.get('/auth/callback', authController.callback);
    router.post('/webhooks/uninstall', authController.uninstall);

    app.use('/', router);
};
