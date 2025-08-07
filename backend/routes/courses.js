const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

// 🔒 Middleware: verificare dacă e profesor
const isProfessor = (req, res, next) => {
    if (req.session.user?.role === 'profesor') next();
    else res.status(403).json({ message: 'Acces permis doar profesorilor.' });
};

// ✅ Adăugare curs
router.post('/', auth, isProfessor, async (req, res) => {
    try {
        const course = new Course({ ...req.body, createdBy: req.session.user.id });
        await course.save();
        res.status(201).json(course);
    } catch (err) {
        res.status(500).json({ message: 'Eroare la salvarea cursului.' });
    }
});

// ✅ Editare curs
router.put('/:id', auth, isProfessor, async (req, res) => {
    try {
        const course = await Course.findOneAndUpdate(
            { _id: req.params.id, createdBy: req.session.user.id },
            req.body,
            { new: true }
        );
        if (!course) return res.status(404).json({ message: 'Curs inexistent sau fără permisiune.' });
        res.json(course);
    } catch (err) {
        res.status(500).json({ message: 'Eroare la actualizare.' });
    }
});

// ✅ Ștergere curs
router.delete('/:id', auth, isProfessor, async (req, res) => {
    try {
        const result = await Course.deleteOne({ _id: req.params.id, createdBy: req.session.user.id });
        if (result.deletedCount === 0)
            return res.status(404).json({ message: 'Curs inexistent sau fără permisiune.' });
        res.json({ message: 'Curs șters cu succes.' });
    } catch (err) {
        res.status(500).json({ message: 'Eroare la ștergere.' });
    }
});

// ✅ Listare toate cursurile (inclusiv pentru frontend)
router.get('/', async (req, res) => {
    const { domain, lang, startDate, endDate } = req.query;
    const filters = {};
    if (domain) filters.domain = domain;
    if (lang) filters.languages = lang;
    if (startDate && endDate)
        filters.startDate = { $gte: new Date(startDate), $lte: new Date(endDate) };

    try {
        const courses = await Course.find(filters);
        res.json(courses);
    } catch (err) {
        res.status(500).json({ message: 'Eroare la listare.' });
    }
});


router.get('/available', async (req, res) => {
    const { start, end } = req.query;
    if (!start || !end) {
        return res.status(400).json({ message: 'Start și end sunt obligatorii' });
    }

    try {
        const courses = await Course.find({
            startDate: { $lte: new Date(end) },
            endDate: { $gte: new Date(start) }
        });

        const result = await Promise.all(
            courses.map(async course => {
                const enrolledCount = await Enrollment.countDocuments({ courseId: course._id });
                return {
                    ...course.toObject(),
                    availableSeats: course.seatsAvailable - enrolledCount,
                    isAvailable: enrolledCount < course.seatsAvailable
                };
            })
        );

        res.json(result);
    } catch (err) {
        res.status(500).json({ message: 'Eroare la filtrare cursuri' });
    }
});

module.exports = router;
