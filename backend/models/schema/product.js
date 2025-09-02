const sequelize = require('../connection');
const { DataTypes } = require('sequelize');

const Product = sequelize.define('products', {
    id: {
        type: DataTypes.INTEGER(11),
        autoIncrement: true,
        primaryKey: true,
        comment: "Primary key, auto-incrementing identifier."
    },
    store_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'stores',
            key: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        comment: "Foreign key referencing the associated store."
    },
    product_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "Product name can't be empty!"
            },
            notNull: {
                msg: "Please provide a product name!"
            }
        },
        comment: "Name of the product."
    },
    product_description: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Optional description of the product."
    },
    product_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            isDecimal: {
                msg: "Please provide a valid price!"
            },
            notNull: {
                msg: "Product price cannot be null!"
            }
        },
        set(value) {
            this.setDataValue('product_price', parseFloat(value).toFixed(2));
        },
        comment: "Price of the product, formatted to two decimal places."
    },
    product_quantity: {
        type: DataTypes.INTEGER(11),
        allowNull: false,
        validate: {
            isInt: {
                msg: "Quantity must be an integer!"
            },
            min: {
                args: [0],
                msg: "Quantity cannot be negative!"
            },
            notNull: {
                msg: "Please provide a product quantity!"
            }
        },
        comment: "Available quantity of the product in stock."
    },
    product_code: {
        type: DataTypes.STRING(8),
        allowNull: false,
        comment: "Unique product code, generated automatically."
    },
    unique_code: {
        type: DataTypes.STRING(13),
        allowNull: false,
        validate: {
            notNull: {
                msg: "Please provide unique code!"
            }
        },
        comment: "Unique code for each product given by merchant."
    },
    commission: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        validate: {
            min: 0,
            max: 100
        },
        set(value) {
            this.setDataValue('commission', parseFloat(value).toFixed(2));
        },
        comment: "Commission rate for influencers, as a percentage."
    },
    product_image: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "Please provide a product image!"
            },
            notNull: {
                msg: "Product image cannot be null!"
            }
        },
        comment: "URL of the product image."
    },
    variant_id: {
        type: DataTypes.STRING(14),
        allowNull: true,
        comment: "Variant ID of the product only if it is on shopify."
    }
}, {
    freezeTableName: true,
    indexes: [
        { unique: true, fields: ['product_code'] },
        { unique: true, fields: ['unique_code'] },
        { fields: ['product_name'] }
    ],
    paranoid: true,
});

module.exports = Product;