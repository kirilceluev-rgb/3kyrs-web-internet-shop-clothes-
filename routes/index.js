var express = require('express');
var router = express.Router();

let students = [
    { id: 1, name: 'Ivan', group: 'IK-34' },
    { id: 2, name: 'Petro', group: 'IK-34' }
];

router.get('/', function (req, res, next) {
    res.render('index', { title: 'Express' });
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

module.exports = router;