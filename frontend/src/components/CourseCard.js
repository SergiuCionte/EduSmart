// CourseCard.jsx
import React from 'react';
import moment from 'moment';
import './CourseCard.css';

const CourseCard = ({ course, isAvailable, availableSeats, onEnroll, isEnrolled }) => {
    return (
        <div className={`course-card ${!isAvailable ? 'unavailable' : ''} ${isEnrolled ? 'enrolled' : ''}`}>
            <h3 className="course-title">{course.title}</h3>
            <div className="course-details">
                <p className="course-domain">
                    <strong>Domeniu:</strong> {course.domain}
                </p>
                <p className="course-dates">
                    <strong>Perioada:</strong> {moment(course.startDate).format('DD.MM.YYYY')} - {moment(course.endDate).format('DD.MM.YYYY')}
                </p>
                <p className="course-sessions">
                    <strong>Număr sesiuni:</strong> {course.sessions}
                </p>
                <p className="course-languages">
                    <strong>Limbi disponibile:</strong> {course.languages.join(', ')}
                </p>
                <p className="course-price">
                    <strong>Preț:</strong> {course.price} RON
                </p>
                <div className="course-availability">
                    {isAvailable ? (
                        <p className="available">Locuri disponibile: {availableSeats}/{course.seatsAvailable}</p>
                    ) : (
                        <p className="unavailable">Nu mai sunt locuri disponibile</p>
                    )}
                </div>
            </div>
            <div className="course-description">
                <p>{course.description}</p>
            </div>
            <div className="course-actions">
                {isEnrolled ? (
                    <button className="enrolled-button" disabled>Înscris</button>
                ) : (
                    <button
                        className="enroll-button"
                        onClick={onEnroll}
                        disabled={!isAvailable}
                    >
                        {isAvailable ? 'Înscrie-te' : 'Indisponibil'}
                    </button>
                )}
            </div>
        </div>
    );
};

export default CourseCard;