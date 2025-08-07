// src/pages/ProfessorDashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import './ProfessorDashboard.css';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const ProfessorDashboard = ({ user }) => {
    const [activeTab, setActiveTab] = useState('courses');
    const [courses, setCourses] = useState([]);
    const [enrollmentDates, setEnrollmentDates] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [enrollmentStats, setEnrollmentStats] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        domain: 'IT & Programare',
        startDate: '',
        endDate: '',
        sessions: 1,
        price: 0,
        seatsAvailable: 1,
        languages: ['ro']
    });
    const [editMode, setEditMode] = useState(false);
    const [formErrors, setFormErrors] = useState({});

    const domains = [
        'IT & Programare',
        'Design & Multimedia',
        'Business & Management',
        'Marketing Digital',
        'Limbi străine',
        'Dezvoltare personală'
    ];

    const languages = ['ro', 'en', 'fr', 'de'];

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const res = await axios.get('/courses');
            // Filter courses created by this professor
            const professorCourses = res.data.filter(
                course => course.createdBy === user.id
            );
            setCourses(professorCourses);
        } catch (err) {
            console.error('Error fetching courses:', err);
        }
    };

    const fetchEnrollmentCalendar = async () => {
        try {
            const res = await axios.get('/enrollments/calendar');
            const dates = res.data.dates.map(dateStr => new Date(dateStr));
            setEnrollmentDates(dates);
        } catch (err) {
            console.error('Error fetching enrollment calendar:', err);
        }
    };

    const fetchEnrollmentStats = async (courseId) => {
        try {
            const res = await axios.get(`/enrollments/stats/${courseId}`);
            setEnrollmentStats(res.data);
        } catch (err) {
            console.error('Error fetching enrollment stats:', err);
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (tab === 'enrollments') {
            fetchEnrollmentCalendar();
        }
    };

    const handleCourseSelect = (course) => {
        setSelectedCourse(course);
        fetchEnrollmentStats(course._id);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });

        // Clear error when user starts typing
        if (formErrors[name]) {
            setFormErrors({
                ...formErrors,
                [name]: ''
            });
        }
    };

    const handleLanguageChange = (language) => {
        const updatedLanguages = [...formData.languages];

        if (updatedLanguages.includes(language)) {
            const index = updatedLanguages.indexOf(language);
            updatedLanguages.splice(index, 1);
        } else {
            updatedLanguages.push(language);
        }

        setFormData({
            ...formData,
            languages: updatedLanguages
        });
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Titlul este obligatoriu';
        }

        if (!formData.description.trim()) {
            newErrors.description = 'Descrierea este obligatorie';
        }

        if (!formData.startDate) {
            newErrors.startDate = 'Data de început este obligatorie';
        }

        if (!formData.endDate) {
            newErrors.endDate = 'Data de sfârșit este obligatorie';
        } else if (new Date(formData.endDate) <= new Date(formData.startDate)) {
            newErrors.endDate = 'Data de sfârșit trebuie să fie după data de început';
        }

        if (formData.sessions < 1) {
            newErrors.sessions = 'Numărul de sesiuni trebuie să fie cel puțin 1';
        }

        if (formData.price < 0) {
            newErrors.price = 'Prețul nu poate fi negativ';
        }

        if (formData.seatsAvailable < 1) {
            newErrors.seatsAvailable = 'Numărul de locuri disponibile trebuie să fie cel puțin 1';
        }

        if (formData.languages.length === 0) {
            newErrors.languages = 'Selectați cel puțin o limbă';
        }

        setFormErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (validateForm()) {
            try {
                if (editMode) {
                    await axios.put(`/courses/${formData._id}`, formData);
                } else {
                    await axios.post('/courses', formData);
                }

                // Reset form and refresh courses
                setFormData({
                    title: '',
                    description: '',
                    domain: 'IT & Programare',
                    startDate: '',
                    endDate: '',
                    sessions: 1,
                    price: 0,
                    seatsAvailable: 1,
                    languages: ['ro']
                });
                setEditMode(false);
                fetchCourses();
            } catch (err) {
                console.error('Error saving course:', err);
            }
        }
    };

    const handleEdit = (course) => {
        setFormData({
            ...course,
            startDate: course.startDate.split('T')[0],
            endDate: course.endDate.split('T')[0]
        });
        setEditMode(true);
    };

    const handleDelete = async (courseId) => {
        if (window.confirm('Sigur doriți să ștergeți acest curs?')) {
            try {
                await axios.delete(`/courses/${courseId}`);
                fetchCourses();
            } catch (err) {
                console.error('Error deleting course:', err);
            }
        }
    };

    const renderChartData = () => {
        if (!enrollmentStats) return null;

        const data = {
            labels: enrollmentStats.map(stat => stat.month),
            datasets: [
                {
                    label: 'Număr de studenți',
                    data: enrollmentStats.map(stat => stat.students),
                    backgroundColor: 'rgba(75, 192, 192, 0.6)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                }
            ]
        };

        const options = {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: `Statistici înscrieri - ${selectedCourse?.title}`
                }
            }
        };

        return { data, options };
    };

    return (
        <div className="professor-dashboard">
            <h1>Panou de control - Profesor</h1>

            <div className="dashboard-tabs">
                <button
                    className={activeTab === 'courses' ? 'active' : ''}
                    onClick={() => handleTabChange('courses')}
                >
                    Gestionare cursuri
                </button>
                <button
                    className={activeTab === 'enrollments' ? 'active' : ''}
                    onClick={() => handleTabChange('enrollments')}
                >
                    Statistici înscrieri
                </button>
            </div>

            {activeTab === 'courses' && (
                <div className="courses-management">
                    <h2>{editMode ? 'Editare curs' : 'Adăugare curs nou'}</h2>

                    <form onSubmit={handleSubmit} className="course-form">
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="title">Titlu</label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    className={formErrors.title ? 'error' : ''}
                                />
                                {formErrors.title && <span className="error-message">{formErrors.title}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="domain">Domeniu</label>
                                <select
                                    id="domain"
                                    name="domain"
                                    value={formData.domain}
                                    onChange={handleInputChange}
                                >
                                    {domains.map(domain => (
                                        <option key={domain} value={domain}>{domain}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="description">Descriere</label>
                            <textarea
                                id="description"
                                name="description"
                                rows="3"
                                value={formData.description}
                                onChange={handleInputChange}
                                className={formErrors.description ? 'error' : ''}
                            ></textarea>
                            {formErrors.description && <span className="error-message">{formErrors.description}</span>}
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="startDate">Data început</label>
                                <input
                                    type="date"
                                    id="startDate"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleInputChange}
                                    className={formErrors.startDate ? 'error' : ''}
                                />
                                {formErrors.startDate && <span className="error-message">{formErrors.startDate}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="endDate">Data sfârșit</label>
                                <input
                                    type="date"
                                    id="endDate"
                                    name="endDate"
                                    value={formData.endDate}
                                    onChange={handleInputChange}
                                    className={formErrors.endDate ? 'error' : ''}
                                />
                                {formErrors.endDate && <span className="error-message">{formErrors.endDate}</span>}
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="sessions">Număr sesiuni</label>
                                <input
                                    type="number"
                                    id="sessions"
                                    name="sessions"
                                    value={formData.sessions}
                                    onChange={handleInputChange}
                                    min="1"
                                    className={formErrors.sessions ? 'error' : ''}
                                />
                                {formErrors.sessions && <span className="error-message">{formErrors.sessions}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="price">Preț (RON)</label>
                                <input
                                    type="number"
                                    id="price"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleInputChange}
                                    min="0"
                                    step="0.01"
                                    className={formErrors.price ? 'error' : ''}
                                />
                                {formErrors.price && <span className="error-message">{formErrors.price}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="seatsAvailable">Locuri disponibile</label>
                                <input
                                    type="number"
                                    id="seatsAvailable"
                                    name="seatsAvailable"
                                    value={formData.seatsAvailable}
                                    onChange={handleInputChange}
                                    min="1"
                                    className={formErrors.seatsAvailable ? 'error' : ''}
                                />
                                {formErrors.seatsAvailable && <span className="error-message">{formErrors.seatsAvailable}</span>}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Limbi disponibile</label>
                            <div className="language-checkboxes">
                                {languages.map(lang => (
                                    <label key={lang} className="language-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.languages.includes(lang)}
                                            onChange={() => handleLanguageChange(lang)}
                                        />
                                        {lang === 'ro' ? 'Română' :
                                            lang === 'en' ? 'Engleză' :
                                                lang === 'fr' ? 'Franceză' : 'Germană'}
                                    </label>
                                ))}
                            </div>
                            {formErrors.languages && <span className="error-message">{formErrors.languages}</span>}
                        </div>

                        <div className="form-buttons">
                            {editMode && (
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={() => {
                                        setFormData({
                                            title: '',
                                            description: '',
                                            domain: 'IT & Programare',
                                            startDate: '',
                                            endDate: '',
                                            sessions: 1,
                                            price: 0,
                                            seatsAvailable: 1,
                                            languages: ['ro']
                                        });
                                        setEditMode(false);
                                    }}
                                >
                                    Anulare
                                </button>
                            )}
                            <button type="submit" className="submit-btn">
                                {editMode ? 'Actualizare curs' : 'Adaugă curs'}
                            </button>
                        </div>
                    </form>

                    <h2>Cursurile mele</h2>

                    {courses.length > 0 ? (
                        <div className="courses-list">
                            {courses.map(course => (
                                <div key={course._id} className="course-item">
                                    <div className="course-header">
                                        <h3>{course.title}</h3>
                                        <span className="domain-tag">{course.domain}</span>
                                    </div>
                                    <p className="course-description">{course.description}</p>
                                    <div className="course-details">
                                        <div className="detail">
                      <span>
                        <i className="fas fa-calendar"></i>
                          {new Date(course.startDate).toLocaleDateString()} -
                          {new Date(course.endDate).toLocaleDateString()}
                      </span>
                                        </div>
                                        <div className="detail">
                      <span>
                        <i className="fas fa-chair"></i>
                          {course.seatsAvailable} locuri
                      </span>
                                        </div>
                                        <div className="detail">
                      <span>
                        <i className="fas fa-money-bill"></i>
                          {course.price} RON
                      </span>
                                        </div>
                                        <div className="detail">
                      <span>
                        <i className="fas fa-language"></i>
                          {course.languages.join(', ')}
                      </span>
                                        </div>
                                    </div>
                                    <div className="course-actions">
                                        <button
                                            onClick={() => handleEdit(course)}
                                            className="edit-btn"
                                        >
                                            <i className="fas fa-edit"></i> Editare
                                        </button>
                                        <button
                                            onClick={() => handleDelete(course._id)}
                                            className="delete-btn"
                                        >
                                            <i className="fas fa-trash"></i> Ștergere
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="no-courses">Nu aveți cursuri create. Începeți prin a adăuga un curs nou.</p>
                    )}
                </div>
            )}

            {activeTab === 'enrollments' && (
                <div className="enrollments-statistics">
                    <div className="statistics-container">
                        <div className="calendar-container">
                            <h2>Calendar înscrieri</h2>
                            <Calendar
                                value={null}
                                tileClassName={({ date }) => {
                                    const dateStr = date.toISOString().split('T')[0];
                                    const hasEnrollment = enrollmentDates.some(
                                        enrollDate => enrollDate.toISOString().split('T')[0] === dateStr
                                    );
                                    return hasEnrollment ? 'enrollment-date' : null;
                                }}
                            />
                            <p className="calendar-legend">
                                <span className="enrollment-marker"></span> Zile cu înscrieri
                            </p>
                        </div>

                        <div className="stats-container">
                            <h2>Statistici per curs</h2>

                            {courses.length > 0 ? (
                                <div className="course-selector">
                                    <label htmlFor="courseSelect">Selectează un curs:</label>
                                    <select
                                        id="courseSelect"
                                        onChange={(e) => {
                                            const course = courses.find(c => c._id === e.target.value);
                                            handleCourseSelect(course);
                                        }}
                                        value={selectedCourse?._id || ''}
                                    >
                                        <option value="" disabled>Alege un curs</option>
                                        {courses.map(course => (
                                            <option key={course._id} value={course._id}>
                                                {course.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ) : (
                                <p className="no-courses">Nu aveți cursuri pentru care să afișăm statistici.</p>
                            )}

                            {selectedCourse && enrollmentStats && enrollmentStats.length > 0 ? (
                                <div className="chart-container">
                                    <Bar data={renderChartData().data} options={renderChartData().options} />
                                </div>
                            ) : selectedCourse ? (
                                <p className="no-data">Nu există înscrieri pentru acest curs.</p>
                            ) : null}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfessorDashboard;