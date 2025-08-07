const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
}));

mongoose.connect(process.env.MONGO_URI);

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: {
        maxAge: 1000 * 60 * 60 * 24, // 1 zi
        secure: false, // true doar cu HTTPS
        httpOnly: true,
    }
}));

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const chatRoutes = require('./routes/chatbot');
app.use('/api/chatbot', chatRoutes);

const courseRoutes = require('./routes/courses');
app.use('/api/courses', courseRoutes);

const enrollmentRoutes = require('./routes/enrollments');
app.use('/api/enrollments', enrollmentRoutes);



app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});
