const db = require("../models/index");

const referralLinkService = {
    getProductWithRef: async (product_code, influencerEmail) => {
        const influencer = await db.Influencer.findOne({ where: { email: influencerEmail } });
        const product = await db.Product.findOne({ where: { product_code } });
        const existingReferral = await db.ReferralLink.findOne({
            where: { influencer_id: influencer.id, product_id: product.id }
        });

        const productLink = referralLinkService.generateLink(product_code, influencer.influencer_code);

        if (!existingReferral) {
            await db.ReferralLink.create({
                referral_link: productLink,
                influencer_id: influencer.id,
                product_id: product.id
            });
        }

        return {
            product,
            influencer_code: influencer.influencer_code,
            product_link: productLink
        };
    },

    generateLink: (product_code, influencer_code) => {
        return `http://localhost:5173/product/${product_code}?ref=${influencer_code}`;
    },

getReferralLinks: async (influencerEmail,filters = {}) => {
   const { page = 1 } = filters;
   
   const limit = 5;
   const offset = (parseInt(page) - 1) * limit;
   const influencer = await db.Influencer.findOne({ where: { email: influencerEmail } });
 
    const {count, rows: referralLinks} = await db.ReferralLink.findAndCountAll({
        where: { influencer_id: influencer.id },
        include: [
            {
                model: db.RewardTracking,
                attributes: ['commission'],
                as: "rewardTrackings",
                include: [
                    {
                        model: db.OrderItem,
                        attributes: ['total_price'],
                        as: "orderItem",
                       
                    }
                ],
            }
        ],
        distinct: true, 
        limit,
        offset
    });

const referralLinksWithRevenue = referralLinks.map(link => {
    if (!link || !Array.isArray(link.rewardTrackings)) {
        console.warn("Skipping link due to missing rewardTracking:", link);
        return { ...link?.get?.({ plain: true }), revenue: "0.00" }; 
    }

    const totalRevenue = link.rewardTrackings.reduce((sum, tracking) => {
        const productPrice = tracking.orderItem.total_price || 0;
        return sum + (parseFloat(tracking.commission || 0) * parseFloat(productPrice)) / 100;
    }, 0);

    return {
        id: link.id,    
        referral_link: link.referral_link,
        revenue: totalRevenue.toFixed(2),
    };
});
      
    return { referralLinks: referralLinksWithRevenue, totalPages: Math.ceil(count / limit)};
},

getProduct: async (product_code, influencerCode) => {
    try {
        const product = await db.Product.findOne({ where: { product_code } });

        if (!product) {
            return null;
        }

        return product;
    } catch (error) {
        throw error;
    }
}   
};

module.exports = referralLinkService;
