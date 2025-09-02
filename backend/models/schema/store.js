const sequelize = require('../connection');
const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');

const Store = sequelize.define('stores', {
    id: {
        type: DataTypes.INTEGER(11),
        autoIncrement: true,
        primaryKey: true,
        comment: "Primary key, auto-incrementing identifier."
    },
    store_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "Store name can't be empty!"
            },
            notNull: {
                msg: "Please provide a store name!"
            }
        },
        comment: "Name of the store."
    },
    domain: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            is: {
                args: /^(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/,
                msg: "Please provide a valid domain name (e.g., example.com)!"
            },
            notNull: {
                msg: "Please provide a domain name!"
            }
        },
        comment: "Domain of the store."
    },
    merchant_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "Please provide a merchant name!"
            },
            notNull: {
                msg: "Merchant name cannot be null!"
            }
        },
        comment: "Name of the merchant."
    },
    merchant_email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            isEmail: {
                msg: "Please provide a valid email!"
            },
            notNull: {
                msg: "Please provide an email!"
            }
        },
        comment: "Email of the merchant."
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            is: {
                args: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/,
                msg: "Password must be 8-16 characters long, include uppercase, lowercase, number, and special character."
            },
            notNull: {
                msg: "Please provide a password!"
            }
        },
        comment: "Hashed password of the merchant."
    },
    access_token: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    }
}, {
    freezeTableName: true,
    indexes: [
        { unique: true, fields: ['domain'] },
        { unique: true, fields: ['merchant_email'] },
        { fields: ['store_name'] }
    ],
    hooks: {
        beforeCreate: async (store) => {
            store.password = await bcrypt.hash(store.password, 10);
        },
        beforeUpdate: async (store) => {
            if (store.changed("password")) {
                store.password = await bcrypt.hash(store.password, 10);
            }
        }
    }

});

module.exports = Store;