const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    date: { type: Date, default: Date.now },
    totalCost: Number
});


module.exports = mongoose.model('Enrollment', enrollmentSchema);
