const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SECRET_KEY = 'secret123';
const users = [];

// Реєстрація
router.post('/register', async (req, res) => {
    try {
        const { email, password, confirmPassword } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Всі поля обов'язкові" });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Невірний email" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Пароль мінімум 6 символів" });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Паролі не співпадають" });
        }

        const userExists = users.find(u => u.email === email);
        if (userExists) {
            return res.status(400).json({ message: "Користувач вже існує" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        users.push({ email, password: hashedPassword, role: 'user' });

        res.status(201).json({ message: "Користувача створено" });
    } catch (error) {
        res.status(500).json({ message: "Помилка сервера" });
    }
});

// Авторизація
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = users.find(u => u.email === email);
        if (!user) {
            return res.status(400).json({ message: "Користувача не знайдено" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Невірний пароль" });
        }

        const token = jwt.sign({ email, role: user.role }, SECRET_KEY, { expiresIn: '1h' });
        res.json({ token });
    } catch (error) {
        res.status(500).json({ message: "Помилка сервера" });
    }
});

// Захищений маршрут - профіль
router.get('/profile', (req, res) => {
    const token = req.headers['authorization'];

    if (!token) {
        return res.status(401).json({ message: "Немає токена" });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        res.json({ message: "Доступ дозволено", user: decoded });
    } catch (error) {
        res.status(401).json({ message: "Невірний токен" });
    }
});

// Logout
router.post('/logout', (req, res) => {
    res.json({ message: "Вихід виконано успішно" });
});

module.exports = router;