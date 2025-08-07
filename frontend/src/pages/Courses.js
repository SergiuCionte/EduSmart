// src/pages/Courses.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import './Courses.css';

const Courses = ({ user }) => {
    const [courses, setCourses] = useState([]);
    const [filteredCourses, setFilteredCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [selectedDomains, setSelectedDomains] = useState([]);
    const location = useLocation();

    const domains = [
        'IT & Programare',
        'Design & Multimedia',
        'Business & Management',
        'Marketing Digital',
        'Limbi străine',
        'Dezvoltare personală'
    ];

    // Get search parameters
    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const search = queryParams.get('search');

        const fetchCourses = async () => {
            try {
                const res = await axios.get('/courses');
                setCourses(res.data);

                // Apply initial filtering based on search query if exists
                if (search) {
                    const filtered = res.data.filter(course =>
                        course.title.toLowerCase().includes(search.toLowerCase()) ||
                        course.description.toLowerCase().includes(search.toLowerCase())
                    );
                    setFilteredCourses(filtered);
                } else {
                    setFilteredCourses(res.data);
                }
            } catch (err) {
                console.error('Error fetching courses:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, [location.search]);

    // Filter courses when date or domain filters change
    useEffect(() => {
        let result = [...courses];

        // Filter by date range
        if (startDate && endDate) {
            result = result.filter(course => {
                const courseStart = new Date(course.startDate);
                const courseEnd = new Date(course.endDate);
                return courseStart <= endDate && courseEnd >= startDate;
            });
        }

        // Filter by domains
        if (selectedDomains.length > 0) {
            result = result.filter(course => selectedDomains.includes(course.domain));
        }

        // Prioritize courses in user's language if user is logged in
        if (user && user.preferredLanguage) {
            result.sort((a, b) => {
                const aHasLang = a.languages.includes(user.preferredLanguage);
                const bHasLang = b.languages.includes(user.preferredLanguage);

                if (aHasLang && !bHasLang) return -1;
                if (!aHasLang && bHasLang) return 1;
                return 0;
            });
        }

        setFilteredCourses(result);
    }, [startDate, endDate, selectedDomains, user]);

    const handleDomainChange = (domain) => {
        if (selectedDomains.includes(domain)) {
            setSelectedDomains(selectedDomains.filter(d => d !== domain));
        } else {
            setSelectedDomains([...selectedDomains, domain]);
        }
    };

    const clearFilters = () => {
        setStartDate(null);
        setEndDate(null);
        setSelectedDomains([]);
        setFilteredCourses(courses);
    };

    if (loading) {
        return <div className="loading">Încărcare cursuri...</div>;
    }

    return (
        <div className="courses-page">
            <h1>Explorează cursurile noastre</h1>

            <div className="filters">
                <div className="date-filter">
                    <h3>Filtrare după perioada</h3>
                    <div className="date-pickers">
                        <div>
                            <label>Data început:</label>
                            <DatePicker
                                selected={startDate}
                                onChange={date => setStartDate(date)}
                                selectsStart
                                startDate={startDate}
                                endDate={endDate}
                                placeholderText="Alege data"
                                dateFormat="dd/MM/yyyy"
                            />
                        </div>
                        <div>
                            <label>Data sfârșit:</label>
                            <DatePicker
                                selected={endDate}
                                onChange={date => setEndDate(date)}
                                selectsEnd
                                startDate={startDate}
                                endDate={endDate}
                                minDate={startDate}
                                placeholderText="Alege data"
                                dateFormat="dd/MM/yyyy"
                            />
                        </div>
                    </div>
                </div>

                <div className="domain-filter">
                    <h3>Filtrare după domeniu</h3>
                    <div className="domain-options">
                        {domains.map(domain => (
                            <label key={domain} className="domain-checkbox">
                                <input
                                    type="checkbox"
                                    checked={selectedDomains.includes(domain)}
                                    onChange={() => handleDomainChange(domain)}
                                />
                                {domain}
                            </label>
                        ))}
                    </div>
                </div>

                <button onClick={clearFilters} className="clear-filters">
                    Resetează filtrele
                </button>
            </div>

            <div className="courses-grid">
                {filteredCourses.length > 0 ? (
                    filteredCourses.map(course => (
                        <div key={course._id} className="course-card">
                            <div className="course-header">
                                <h3>{course.title}</h3>
                                <span className="domain-tag">{course.domain}</span>
                            </div>
                            <p className="course-description">{course.description}</p>
                            <div className="course-details">
                                <div className="detail">
                                    <i className="fas fa-calendar"></i>
                                    <span>
                    {new Date(course.startDate).toLocaleDateString()} -
                                        {new Date(course.endDate).toLocaleDateString()}
                  </span>
                                </div>
                                <div className="detail">
                                    <i className="fas fa-chair"></i>
                                    <span>{course.seatsAvailable} locuri disponibile</span>
                                </div>
                                <div className="detail">
                                    <i className="fas fa-money-bill"></i>
                                    <span>{course.price} RON</span>
                                </div>
                                <div className="detail">
                                    <i className="fas fa-language"></i>
                                    <span>{course.languages.join(', ')}</span>
                                </div>
                            </div>
                            {user && user.role === 'student' && (
                                <button className="enroll-btn">
                                    Înscrie-te
                                </button>
                            )}
                        </div>
                    ))
                ) : (
                    <div className="no-courses">
                        <p>Nu am găsit cursuri care să corespundă criteriilor selectate.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Courses;