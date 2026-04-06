const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    'clothing_store',
    'root',
    '',
    {
        host: 'localhost',
        dialect: 'mysql'
    }
);

module.exports = sequelize;