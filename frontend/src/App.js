// EduSmart - Frontend Implementation
// src/App.js
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';

// Components
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Courses from './pages/Courses';
import AboutUs from './pages/AboutUs';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import ProfessorDashboard from './pages/ProfessorDashboard';
import StudentDashboard from './pages/StudentDashboard';
import ChatBot from './components/ChatBot';
import Footer from './components/Footer';

// API configuration
axios.defaults.baseURL = 'http://localhost:5000/api';
axios.defaults.withCredentials = true;

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is logged in on component mount
        const checkAuth = async () => {
            try {
                const res = await axios.get('/auth/me');
                setUser(res.data.user);
            } catch (err) {
                // No active session
                console.log('No active session');
            } finally {
                setLoading(false);
            }
        };

        // Try to get user's location and store it
        const getUserLocation = () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const location = {
                            lat: position.coords.latitude,
                            lng: position.coords.longitude
                        };
                        // Store in localStorage
                        localStorage.setItem('userLocation', JSON.stringify(location));
                    },
                    (error) => {
                        console.error('Error getting location:', error);
                    }
                );
            }
        };

        checkAuth();
        getUserLocation();
    }, []);

    const handleLogout = async () => {
        try {
            await axios.post('/auth/logout');
            setUser(null);
        } catch (err) {
            console.error('Logout error:', err);
        }
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <Router>
            <div className="app">
                <Navbar user={user} handleLogout={handleLogout} />
                <main className="main-content">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/courses" element={<Courses user={user} />} />
                        <Route path="/about" element={<AboutUs />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route
                            path="/login"
                            element={user ? <Navigate to="/" /> : <Login setUser={setUser} />}
                        />
                        <Route
                            path="/register"
                            element={user ? <Navigate to="/" /> : <Register setUser={setUser} />}
                        />
                        <Route
                            path="/professor-dashboard"
                            element={
                                user && user.role === 'profesor'
                                    ? <ProfessorDashboard user={user} />
                                    : <Navigate to="/" />
                            }
                        />
                        <Route
                            path="/student-dashboard"
                            element={
                                user && user.role === 'student'
                                    ? <StudentDashboard user={user} />
                                    : <Navigate to="/" />
                            }
                        />
                    </Routes>
                </main>
                {user && user.role === 'student' && (
                    <ChatBot />
                )}
                <Footer />
            </div>
        </Router>
    );
}

export default App;