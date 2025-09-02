const sequelize = require('../connection');
const { DataTypes } = require('sequelize');

const OrderItem = sequelize.define('order_items', {
    id: {
        type: DataTypes.INTEGER(11),
        autoIncrement: true,
        primaryKey: true,
        comment: "Primary key, auto-incrementing identifier."
    },
    order_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'orders',
            key: 'id'
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        allowNull: true,
        defaultValue: null,
        comment: "Foreign key referencing the associated order."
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
        comment: "Foreign key referencing the associated product."
    },
    quantity: {
        type: DataTypes.INTEGER(11),
        allowNull: false,
        validate: {
            isInt: {
                msg: "Quantity must be an integer!"
            },
            min: {
                args: [1],
                msg: "Quantity must be at least 1!"
            },
            notNull: {
                msg: "Quantity cannot be null!"
            }
        },
        comment: "The quantity of the product in the order item."
    },
    total_price: {
        type: DataTypes.DECIMAL,
        allowNull: false,
        validate: {
            isDecimal: {
                msg: "Total price must be a valid decimal!"
            },
            notNull: {
                msg: "Total price cannot be null!"
            }
        },
        set(value) {
            this.setDataValue('total_price', parseFloat(value).toFixed(2));
        },
        comment: "The total price of the order item, automatically formatted to two decimal places."
    }
}, {
    freezeTableName: true
});

module.exports = OrderItem;