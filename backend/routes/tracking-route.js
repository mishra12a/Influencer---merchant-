
module.exports = app => {
	let router = require("express").Router();
    // router.post('/');
    router.get('/influencer');
    router.get('/merchant');


    app.use('/api/tracking', router);

};
