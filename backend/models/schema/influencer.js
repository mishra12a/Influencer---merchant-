const sequelize = require('../connection');
const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');

const Influencer = sequelize.define('influencers', {
    id: {
        type: DataTypes.INTEGER(11),
        autoIncrement: true,
        primaryKey: true,
        comment: "Primary key, auto-incrementing identifier."
    },
    influencer_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "Influencer name can't be empty!"
            },
            notNull: {
                msg: "Please provide an influencer name!"
            }
        },
        comment: "Name of the influencer, required field."
    },
    email: {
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
        comment: "Unique email address of the influencer."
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
        comment: "Hashed password of the influencer."
    },
    influencer_code: {
        type: DataTypes.STRING(8),
        allowNull: false,
        validate: {
            notNull: {
                msg: "Some issue in code generation!"
            }
        },
        comment: "Auto-generated unique code for the influencer."
    }
}, {
    freezeTableName: true,
    indexes: [
        { unique: true, fields: ['email'] },
        { unique: true, fields: ['influencer_code'] },
        { fields: ['influencer_name'] }
    ],
    hooks: {
        beforeCreate: async (influencer) => {
            influencer.password = await bcrypt.hash(influencer.password, 10);
        },
        beforeUpdate: async (influencer) => {
            if (influencer.changed('password')) {
                influencer.password = await bcrypt.hash(influencer.password, 10);
            }
        }
    }
});

module.exports = Influencer;