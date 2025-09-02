const db = require("../models/index")
const { RESPONSE_CODES, RESPONSE_MESSAGES } = require('../helpers/errors/ResponseCodes');
const axios = require("axios")
const crypto = require("crypto")
const queryString = require("querystring")
const generateToken = require('../helpers/generateToken');
const { log } = require("console");

const authController = {};

const uninstallQuery = `
mutation webhookSubscriptionCreate($topic: WebhookSubscriptionTopic!, $webhookSubscription: WebhookSubscriptionInput!) {
  webhookSubscriptionCreate(topic: $topic, webhookSubscription: $webhookSubscription) {
    webhookSubscription {
      id
      topic
      filter
      format
      endpoint {
        __typename
        ... on WebhookHttpEndpoint {
          callbackUrl
        }
      }
    }
    userErrors {
      field
      message
    }
  }
}
`;

const uninstallVariables = {
    "topic": "APP_UNINSTALLED",
    "webhookSubscription": {
        "callbackUrl": `https://16ef-27-57-161-214.ngrok-free.app/webhooks/uninstall`,
        "format": "JSON",
    }
};

const uninstall = async (shop, accessToken) => {
    try {

        await axios.post(
            `https://${shop}/admin/api/2025-01/graphql.json`,
            {
                query: uninstallQuery,
                variables: uninstallVariables,
            },
            {
                headers: {
                    "X-Shopify-Access-Token": accessToken,
                },
            }
        );

    } catch (error) {
        console.log("uninstall ERROR : ", error.message);
    }
};
authController.uninstall = async (req, res) => {
    try {

        const { domain } = req.body;

        await db.Store.destroy({
            where: {
                domain: domain
            }
        });

    } catch (error) {
        console.log("uninstall webhook ERROR : ", error);
        next(error)
    }
}
authController.auth = async (req, res) => {
    try {
        const { shop } = req.query;

        if (!shop) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({ message: "shop not found!" })
        }

        const redirectUrl = `https://${shop}/admin/oauth/authorize?client_id=${process.env.CLIENT_ID}&scope=${process.env.SCOPE}&redirect_uri=${process.env.REDIRECT_URI}&state=nonce`

        res.redirect(redirectUrl)

    } catch (error) {
        console.log("auth ERROR : ", error);
        next(error)
    }
}
authController.callback = async (req, res) => {
    try {

        const { shop, code, hmac } = req.query;

        let map = { ...req.query }
        delete map['hmac']

        const message = queryString.stringify(map)

        const createHmac = crypto.createHmac("sha256", process.env.CLIENT_SECRET)
            .update(message)
            .digest('hex')

        if (createHmac !== hmac) return res.status(RESPONSE_CODES.UNAUTHORIZED).json({ message: "hmac is inavalid" })

        const response = await axios.post(`https://${shop}/admin/oauth/access_token`, {
            "client_id": process.env.CLIENT_ID,
            "client_secret": process.env.CLIENT_SECRET,
            code
        })
        const accessToken = response.data.access_token

        const shopDetail = await axios.get(`https://${shop}/admin/api/2025-01/shop.json`, {
            headers: {
                "X-Shopify-Access-Token": accessToken
            }
        })

        const result = await db.Store.create({
            store_name: shopDetail.data.shop.name,
            domain: shopDetail.data.shop.domain,
            merchant_name: shopDetail.data.shop.shop_owner,
            merchant_email: shopDetail.data.shop.email,
            password: "temp33N@Db",
            createdAt: shopDetail.data.shop.created_at,
            updatedAt: shopDetail.data.shop.updated_at,
            access_token: accessToken
        })
        const { merchant_email } = result.dataValues;

        const token = await generateToken({ merchant_email });

        await uninstall(shop, accessToken)

        res.redirect(`http://localhost:5173/merchant-dashboard?token=${token}`)

    } catch (error) {
        console.log("callback ERROR : ", error);
        next(error)
    }
}

module.exports = authController