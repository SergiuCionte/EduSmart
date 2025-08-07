// StudentDashboard.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import {Line} from 'recharts';
import './StudentDashboard.css';

// Components
import CourseCard from '../components/CourseCard';
import ChatBot from '../components/ChatBot';

// Set up axios with credentials
axios.defaults.withCredentials = true;
const API_URL = 'http://localhost:5000/api';

const localizer = momentLocalizer(moment);

const StudentDashboard = () => {
    const [user, setUser] = useState(null);
    const [courses, setCourses] = useState([]);
    const [availableCourses, setAvailableCourses] = useState([]);
    const [enrollments, setEnrollments] = useState([]);
    const [selectedDates, setSelectedDates] = useState({
        start: moment().format('YYYY-MM-DD'),
        end: moment().add(3, 'months').format('YYYY-MM-DD')
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showChatbot, setShowChatbot] = useState(false);
    const [filters, setFilters] = useState({
        domain: '',
        language: ''
    });

    // Fetch data when component mounts
    useEffect(() => {
        fetchUserData();
        fetchCourses();
        fetchEnrollments();
    }, []);

    // Fetch available courses when date selection changes
    useEffect(() => {
        fetchAvailableCourses();
    }, [selectedDates]);

    const fetchUserData = async () => {
        try {
            const response = await axios.get(`${API_URL}/auth/me`);
            setUser(response.data.user);
        } catch (err) {
            setError('Nu sunteți autentificat. Vă rugăm să vă autentificați.');
            console.error('Error fetching user data:', err);
        }
    };

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_URL}/courses`, {
                params: filters
            });
            setCourses(response.data);
        } catch (err) {
            setError('Eroare la încărcarea cursurilor');
            console.error('Error fetching courses:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchEnrollments = async () => {
        try {
            const response = await axios.get(`${API_URL}/enrollments/student`);
            setEnrollments(response.data);
        } catch (err) {
            console.error('Error fetching enrollments:', err);
        }
    };

    const fetchAvailableCourses = async () => {
        try {
            const response = await axios.get(`${API_URL}/courses/available`, {
                params: {
                    start: selectedDates.start,
                    end: selectedDates.end
                }
            });
            setAvailableCourses(response.data);
        } catch (err) {
            console.error('Error fetching available courses:', err);
        }
    };

    const handleEnroll = async (courseId) => {
        try {
            await axios.post(`${API_URL}/enrollments/enroll`, { courseId });
            fetchEnrollments(); // Refresh enrollments
            fetchAvailableCourses(); // Refresh available seats
            alert('Înrolare reușită!');
        } catch (err) {
            alert(err.response?.data?.message || 'Eroare la înrolare');
        }
    };

    const handleDateChange = (range) => {
        setSelectedDates({
            start: moment(range.start).format('YYYY-MM-DD'),
            end: moment(range.end).format('YYYY-MM-DD')
        });
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const applyFilters = () => {
        fetchCourses();
    };

    // Extract unique domains and languages for filter dropdowns
    const domains = [...new Set(courses.map(course => course.domain))];
    const languages = [...new Set(courses.flatMap(course => course.languages || []))];

    // Format events for calendar view
    const calendarEvents = enrollments.map(enrollment => {
        const course = courses.find(c => c._id === enrollment.courseId);
        return {
            title: course?.title || 'Curs',
            start: new Date(enrollment.date),
            end: new Date(enrollment.date),
            allDay: true
        };
    });

    if (loading) return <div className="loading">Se încarcă...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="student-dashboard">
            <header>
                <h1>Bun venit, {user?.name || 'Student'}!</h1>
                <button
                    className="chatbot-toggle"
                    onClick={() => setShowChatbot(!showChatbot)}
                >
                    {showChatbot ? 'Închide Asistentul' : 'Deschide Asistentul AI'}
                </button>
            </header>

            {showChatbot && <ChatBot />}

            <section className="course-filters">
                <h2>Filtrează Cursuri</h2>
                <div className="filter-controls">
                    <div className="filter-group">
                        <label>Domeniu:</label>
                        <select
                            name="domain"
                            value={filters.domain}
                            onChange={handleFilterChange}
                        >
                            <option value="">Toate domeniile</option>
                            {domains.map(domain => (
                                <option key={domain} value={domain}>{domain}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Limbă:</label>
                        <select
                            name="language"
                            value={filters.language}
                            onChange={handleFilterChange}
                        >
                            <option value="">Toate limbile</option>
                            {languages.map(lang => (
                                <option key={lang} value={lang}>{lang}</option>
                            ))}
                        </select>
                    </div>

                    <button onClick={applyFilters}>Aplică filtre</button>
                </div>
            </section>

            <section className="date-selection">
                <h2>Verifică disponibilitatea cursurilor</h2>
                <div className="date-controls">
                    <div>
                        <label>De la:</label>
                        <input
                            type="date"
                            value={selectedDates.start}
                            onChange={(e) => setSelectedDates({...selectedDates, start: e.target.value})}
                        />
                    </div>
                    <div>
                        <label>Până la:</label>
                        <input
                            type="date"
                            value={selectedDates.end}
                            onChange={(e) => setSelectedDates({...selectedDates, end: e.target.value})}
                        />
                    </div>
                </div>
            </section>

            <section className="available-courses">
                <h2>Cursuri disponibile în perioada selectată</h2>
                <div className="courses-grid">
                    {availableCourses.length > 0 ? (
                        availableCourses.map(course => (
                            <CourseCard
                                key={course._id}
                                course={course}
                                isAvailable={course.isAvailable}
                                availableSeats={course.availableSeats}
                                onEnroll={() => handleEnroll(course._id)}
                                isEnrolled={enrollments.some(e => e.courseId === course._id)}
                            />
                        ))
                    ) : (
                        <p>Nu există cursuri disponibile în perioada selectată.</p>
                    )}
                </div>
            </section>

            <section className="my-enrollments">
                <h2>Cursurile mele</h2>
                {enrollments.length > 0 ? (
                    <div className="enrollments-list">
                        {enrollments.map(enrollment => {
                            const course = courses.find(c => c._id === enrollment.courseId);
                            return (
                                <div key={enrollment._id} className="enrollment-item">
                                    <h3>{course?.title || 'Curs'}</h3>
                                    <p>Data înrolării: {new Date(enrollment.date).toLocaleDateString()}</p>
                                    <p>Cost total: {enrollment.totalCost} RON</p>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p>Nu sunteți înscris la niciun curs.</p>
                )}
            </section>

            <section className="calendar-view">
                <h2>Calendarul cursurilor</h2>
                <div style={{ height: 500 }}>
                    <Calendar
                        localizer={localizer}
                        events={calendarEvents}
                        startAccessor="start"
                        endAccessor="end"
                        style={{ height: '100%' }}
                    />
                </div>
            </section>
        </div>
    );
};

export default StudentDashboard;