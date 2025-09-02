const sequelize = require('../connection');
const { DataTypes } = require('sequelize');

const RewardTracking = sequelize.define('reward_trackings', {
    id: {
        type: DataTypes.INTEGER(11),
        autoIncrement: true,
        primaryKey: true,
        comment: "Primary key, auto-incrementing identifier."
    },
    referral_link_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'referral_links',
            key: 'id'
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        allowNull: true,
        defaultValue: null,
        comment: "Foreign key referencing the referral link."
    },
    order_item_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'order_items',
            key: 'id'
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        allowNull: true,
        defaultValue: null,
        comment: "Foreign key referencing the order item."
    },
    commission: {
        type: DataTypes.DECIMAL,
        allowNull: false,
        validate: {
            notNull: {
                msg: "Please provide commission!"
            }
        },
        set(value) {
            this.setDataValue('commission', parseFloat(value).toFixed(2));
        },
        comment: "Commission amount associated with the referral-link."
    }
}, {
    freezeTableName: true
});

module.exports = RewardTracking;