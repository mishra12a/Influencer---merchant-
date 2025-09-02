const express = require('express');
const config = require('./config');
const path = require("path")
const exceptionHandling = require('./middleware/exceptionHandling');
const { influencerAuth, merchantAuth } = require('./middleware/authMiddleware');
const { RESPONSE_CODES, RESPONSE_MESSAGES } = require('./helpers/errors/ResponseCodes');
const db = require('./models');
const cors = require('cors')

db.sequelize.sync({ alter: true }).then(() => {
    console.log('Database synced');
}).catch((error) => {
    console.log('Error while syncing database:', error);
});
const app = express();

app.use(cors())
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use('/api/merchant', merchantAuth);
app.use('/api/influencer', influencerAuth);

require("./routes/auth-route.js")(app);
require("./routes/influencer-route.js")(app);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
require("./routes/order-route.js")(app);
require("./routes/product-route.js")(app);
require("./routes/referallink-route.js")(app);
require("./routes/store-route.js")(app);

require("./routes/tracking-route.js")(app)

app.use(exceptionHandling);

app.use((req, res) => {
    res.status(RESPONSE_CODES.NOT_FOUND).send(RESPONSE_MESSAGES.NOT_FOUND);
})


app.listen(config.PORT, () => {
    console.log(`Server running on port ${config.PORT}`);
});