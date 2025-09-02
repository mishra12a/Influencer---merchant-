const { Sequelize } = require('sequelize');
const sequelize = require('./connection');

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import Models
db.Store = require('./schema/store');
db.Product = require('./schema/product');
db.Influencer = require('./schema/influencer');
db.Order = require('./schema/order');
db.OrderItem = require('./schema/order_item');
db.ReferralLink = require('./schema/referal_link');
db.RewardTracking = require('./schema/reward_tracking');

// Associations

// Store -> Product (1:M) *
db.Store.hasMany(db.Product, { foreignKey: 'store_id', sourceKey: 'id', as: 'products' });
db.Product.belongsTo(db.Store, { foreignKey: 'store_id', targetKey: 'id', as: 'store' });

// Store -> Order (1:M) *
db.Store.hasMany(db.Order, { foreignKey: 'store_id', sourceKey: 'id', as: 'orders' });
db.Order.belongsTo(db.Store, { foreignKey: 'store_id', targetKey: 'id', as: 'store' });

// Influencer -> ReferralLink (1:M) *
db.Influencer.hasMany(db.ReferralLink, { foreignKey: 'influencer_id', sourceKey: 'id', as: 'referralLinks' });
db.ReferralLink.belongsTo(db.Influencer, { foreignKey: 'influencer_id', targetKey: 'id', as: 'influencer' });

// Product -> ReferralLink (1:M) *
db.Product.hasMany(db.ReferralLink, { foreignKey: 'product_id', sourceKey: 'id', as: 'referralLinks' });
db.ReferralLink.belongsTo(db.Product, { foreignKey: 'product_id', targetKey: 'id', as: 'product' });

// Product -> OrderItem (1:M) *
db.Product.hasMany(db.OrderItem, { foreignKey: 'product_id', sourceKey: 'id', as: 'orderItems' });
db.OrderItem.belongsTo(db.Product, { foreignKey: 'product_id', targetKey: 'id', as: 'product' });

// ReferralLink -> RewardTracking (1:M) *
db.ReferralLink.hasMany(db.RewardTracking, { foreignKey: 'referral_link_id', sourceKey: 'id', as: 'rewardTrackings' });
db.RewardTracking.belongsTo(db.ReferralLink, { foreignKey: 'referral_link_id', targetKey: 'id', as: 'referralLink' });

// Order -> OrderItem (1:M) *
db.Order.hasMany(db.OrderItem, { foreignKey: 'order_id', sourceKey: 'id', as: 'orderItems' });
db.OrderItem.belongsTo(db.Order, { foreignKey: 'order_id', targetKey: 'id', as: 'order' });

// OrderItem -> RewardTracking (1:1) *
db.OrderItem.hasOne(db.RewardTracking, { foreignKey: 'order_item_id', sourceKey: 'id', as: 'rewardTracking' });
db.RewardTracking.belongsTo(db.OrderItem, { foreignKey: 'order_item_id', targetKey: 'id', as: 'orderItem' });

// db.sequelize.sync({ alter: true }).then(() => { console.log("synced...") })

module.exports = db;