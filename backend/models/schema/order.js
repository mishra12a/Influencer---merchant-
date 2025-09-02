const sequelize = require('../connection');
const { DataTypes } = require('sequelize');

const Order = sequelize.define('orders', {
    id: {
        type: DataTypes.INTEGER(11),
        autoIncrement: true,
        primaryKey: true,
        comment: "Primary key, auto-incrementing identifier."
    },
    order_number: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notNull: {
                msg: "order number cannot be null!"
            }
        }
    },
    store_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'stores',
            key: 'id'
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        allowNull: true,
        defaultValue: null,
        comment: "Foreign key referencing the associated store."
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
        comment: "Total price of the order, formatted to two decimal places."
    },
    status: {
        type: DataTypes.ENUM('pending', 'completed'),
        defaultValue: 'pending',
        validate: {
            isIn: {
                args: [['pending', 'completed']],
                msg: "Invalid payment status!"
            }
        },
        comment: "Status of the payment, either pending or completed."
    }
}, {
    freezeTableName: true
});

module.exports = Order;


