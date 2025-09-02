const sequelize = require('../connection');
const { DataTypes } = require('sequelize');

const ReferralLink = sequelize.define('referral_links', {
    id: {
        type: DataTypes.INTEGER(11),
        autoIncrement: true,
        primaryKey: true,
        comment: "Primary key, auto-incrementing identifier."
    },
    referral_link: {
        type: DataTypes.STRING(2048),
        allowNull: false,
        validate: {
            notNull: {
                msg: "Referral link cannot be null!"
            }
        },
        comment: "The URL for the referral link, must be a valid URL."
    },
    influencer_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'influencers',
            key: 'id'
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        allowNull: true,
        defaultValue: null,
        comment: "Foreign key referencing the influencer associated with the referral link."
    },
    product_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'products',
            key: 'id'
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        allowNull: true,
        defaultValue: null,
        comment: "Foreign key referencing the product associated with the referral link."
    }
}, {
    freezeTableName: true
});

module.exports = ReferralLink;