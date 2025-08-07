const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    role: { type: String, enum: ['student', 'profesor'], default: 'student' },
    preferredLanguage: { type: String, default: 'ro' },
});

module.exports = mongoose.model('User', userSchema);
