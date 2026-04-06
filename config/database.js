const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'clothing_store'
});

connection.connect((err) => {
    if (err) {
        console.error('Помилка підключення:', err);
        return;
    }
    console.log('Підключення до MySQL успішне!');
});

module.exports = connection;