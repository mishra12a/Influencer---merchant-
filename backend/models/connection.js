const { Sequelize } = require("sequelize");
const config = require('../config')

if (!process.env.DB_HOST) {
    throw new Error("Environment variable host for database is not set. Please set it before running the application.");
}
// console.log(config.database);

//DB Connection
const sequelize = new Sequelize(config.database.database, config.database.user, config.database.password, {
    host: config.database.host,
    dialect: config.database.dialect,
    logging: config.database.logging === 'true',
    pool: {
        max: Number(config.database.pool.max),
        min: Number(config.database.pool.min),
        acquire: config.database.pool.acquire,
        idle: config.database.pool.idle
    }
})


module.exports = sequelize