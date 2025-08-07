const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const router = express.Router();
console.log('auth.js loaded');



router.post('/register', async (req, res) => {
    const { name, email, password, role, preferredLanguage } = req.body;

    try {
        // Verifică dacă email-ul este deja folosit
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email deja folosit.' });
        }

        // Hash-uim parola înainte de salvare
        const hashedPassword = await bcrypt.hash(password, 10);

        // Creăm și salvăm utilizatorul
        const user = new User({
            name,
            email,
            password: hashedPassword,
            role: role || 'student',
            preferredLanguage: preferredLanguage || 'ro'
        });

        await user.save();

        // Setăm sesiunea utilizatorului
        req.session.user = {
            id: user._id,
            name: user.name,
            role: user.role
        };

        res.status(201).json({ message: 'Cont creat cu succes.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Eroare server la înregistrare.' });
    }
});


router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Email inexistent.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Parolă incorectă.' });
        }

        req.session.user = {
            id: user._id,
            name: user.name,
            role: user.role
        };

        res.json({ message: 'Logare reușită.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Eroare server la logare.' });
    }
});


router.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ message: 'Eroare la delogare.' });
        }
        res.clearCookie('connect.sid'); // curăță cookie-ul de sesiune
        res.json({ message: 'Delogat cu succes.' });
    });
});


router.get('/me', (req, res) => {
    if (req.session.user) {
        res.json({ user: req.session.user });
    } else {
        res.status(401).json({ message: 'Neautentificat.' });
    }
});

module.exports = router;
