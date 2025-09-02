const referrallinkController=require("../controllers/referrallink-controller")


module.exports = app => {
	let router = require("express").Router();
    router.post('/');
    router.get('/api/influencer/product/:product_code',referrallinkController.getProductWithRef);
    router.get("/api/influencer/referral-links", referrallinkController.getReferralLinks);
  
   router.get("/product/:product_code",  referrallinkController.getProduct );

    app.use('/', router);

};