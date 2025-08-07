const express = require('express');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const auth = require('../middleware/authMiddleware');

const router = express.Router();


const isProfessor = (req, res, next) => {
    if (req.session.user?.role === 'profesor') next();
    else res.status(403).json({ message: 'Acces interzis' });
};


router.get('/calendar', auth, isProfessor, async (req, res) => {
    try {
        const courses = await Course.find({ createdBy: req.session.user.id }).select('_id');
        const courseIds = courses.map(c => c._id);

        const enrollments = await Enrollment.find({ courseId: { $in: courseIds } });

        const dates = enrollments.map(e => e.date.toISOString().split('T')[0]); // doar YYYY-MM-DD
        const grouped = [...new Set(dates)]; // fără duplicate

        res.json({ dates: grouped });
    } catch (err) {
        res.status(500).json({ message: 'Eroare la extragere calendar' });
    }
});


router.get('/stats/:courseId', auth, isProfessor, async (req, res) => {
    try {
        const course = await Course.findOne({ _id: req.params.courseId, createdBy: req.session.user.id });
        if (!course) return res.status(404).json({ message: 'Curs inexistent sau acces neautorizat.' });

        const stats = await Enrollment.aggregate([
            { $match: { courseId: course._id } },
            {
                $group: {
                    _id: { month: { $month: "$date" }, year: { $year: "$date" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        res.json(stats.map(s => ({
            month: `${s._id.month}/${s._id.year}`,
            students: s.count
        })));
    } catch (err) {
        res.status(500).json({ message: 'Eroare la generare statistici' });
    }
});


// 🔒 doar studenți
const isStudent = (req, res, next) => {
    if (req.session.user?.role === 'student') next();
    else res.status(403).json({ message: 'Acces interzis' });
};

// ✅ Înrolare student la curs
router.post('/enroll', auth, isStudent, async (req, res) => {
    const { courseId } = req.body;
    try {
        const course = await Course.findById(courseId);
        if (!course) return res.status(404).json({ message: 'Cursul nu există' });

        // Verificare dublă înrolare
        const alreadyEnrolled = await Enrollment.findOne({
            studentId: req.session.user.id,
            courseId: course._id
        });
        if (alreadyEnrolled)
            return res.status(400).json({ message: 'Ești deja înscris la acest curs.' });

        // Verificare locuri disponibile
        const currentEnrollments = await Enrollment.countDocuments({ courseId: course._id });
        if (currentEnrollments >= course.seatsAvailable)
            return res.status(400).json({ message: 'Nu mai sunt locuri disponibile.' });

        // Înrolare și calcul cost
        const enrollment = new Enrollment({
            studentId: req.session.user.id,
            courseId: course._id,
            totalCost: course.price
        });

        await enrollment.save();
        res.status(201).json({ message: 'Înrolare reușită', enrollment });
    } catch (err) {
        res.status(500).json({ message: 'Eroare la înrolare' });
    }
});


module.exports = router;
