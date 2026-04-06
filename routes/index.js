var express = require('express');
var router = express.Router();
const connection = require('../config/database');

let students = [
    { id: 1, name: 'Ivan', group: 'IK-34' },
    { id: 2, name: 'Petro', group: 'IK-34' }
];

router.get('/', function (req, res, next) {
    res.sendFile('index.html', { root: './public' });
});

router.get('/students', function (req, res) {
    res.json(students);
});

router.post('/students', function (req, res) {
    const newStudent = req.body;
    students.push(newStudent);
    res.json(newStudent);
});

router.put('/students/:id', function (req, res) {
    const id = parseInt(req.params.id);
    const updatedStudent = req.body;
    students = students.map(student =>
        student.id === id ? updatedStudent : student
    );
    res.json(updatedStudent);
});

router.delete('/students/:id', function (req, res) {
    const id = parseInt(req.params.id);
    students = students.filter(student => student.id !== id);
    res.json({ message: 'Student deleted' });
});

router.get('/api/products', (req, res) => {
    const { category } = req.query;
    let query = 'SELECT * FROM products';
    let params = [];
    if (category) {
        query += ' WHERE category = ?';
        params.push(category);
    }
    connection.query(query, params, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

router.get('/api/products/:id', (req, res) => {
    connection.query('SELECT * FROM products WHERE id = ?', [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ error: 'Товар не знайдено' });
        res.json(results[0]);
    });
});

router.get('/api/categories', (req, res) => {
    connection.query('SELECT category, COUNT(*) as count FROM products GROUP BY category', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

module.exports = router;