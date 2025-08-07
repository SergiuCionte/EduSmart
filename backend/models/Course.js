const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    title: String,
    description: String,
    domain: String,
    startDate: Date,
    endDate: Date,
    sessions: Number,
    price: Number,
    seatsAvailable: Number,
    languages: [String],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
