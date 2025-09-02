const productController = require('../controllers/product-controller');
const { influencerAuth } = require('../middleware/authMiddleware');
const upload = require('../middleware/fileUpload');

module.exports = app => {
    let router = require("express").Router();
    router.post('/api/merchant/product', upload.single('product_image'), productController.createProduct);
    router.get('/api/merchant/product', productController.getProducts);
    router.put('/api/merchant/product/:id', upload.single('product_image'), productController.updateProduct);
    router.get('/api/influencer/product', productController.getAllProducts);
    router.post('/api/merchant/products',productController.addProduct);
    // router.get('/api/influencer/product/:product_code', productController.getProductWithRef);
    router.delete('/api/merchant/product/:id', productController.deleteProduct);
    router.get('/api/merchant/getShopifyProducts', productController.getShopifyProducts);

    app.use('/', router);

};