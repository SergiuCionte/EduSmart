import React, { useState } from 'react';
//import './Contact.css';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [errors, setErrors] = useState({});
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: ''
            });
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Numele este obligatoriu';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email-ul este obligatoriu';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Email-ul nu este valid';
        }

        if (!formData.subject.trim()) {
            newErrors.subject = 'Subiectul este obligatoriu';
        }

        if (!formData.message.trim()) {
            newErrors.message = 'Mesajul este obligatoriu';
        } else if (formData.message.trim().length < 10) {
            newErrors.message = 'Mesajul trebuie să conțină cel puțin 10 caractere';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (validateForm()) {
            // In a real app, you would send this data to your backend
            console.log('Form submitted:', formData);

            // Reset form
            setFormData({
                name: '',
                email: '',
                subject: '',
                message: ''
            });

            setSubmitted(true);

            // Hide success message after 5 seconds
            setTimeout(() => {
                setSubmitted(false);
            }, 5000);
        }
    };

    // Try to get user's location from local storage for the map
    const userLocation = JSON.parse(localStorage.getItem('userLocation'));

    return (
        <div className="contact-page">
            <h1>Contactează-ne</h1>

            <div className="contact-content">
                <div className="contact-info">
                    <div className="info-card">
                        <i className="fas fa-map-marker-alt"></i>
                        <h3>Adresă</h3>
                        <p>Strada Academiei nr. 14, București</p>
                    </div>

                    <div className="info-card">
                        <i className="fas fa-phone"></i>
                        <h3>Telefon</h3>
                        <p>+40 21 123 4567</p>
                    </div>

                    <div className="info-card">
                        <i className="fas fa-envelope"></i>
                        <h3>Email</h3>
                        <p>contact@edusmart.ro</p>
                    </div>

                    <div className="info-card">
                        <i className="fas fa-clock"></i>
                        <h3>Program</h3>
                        <p>Luni - Vineri: 9:00 - 18:00</p>
                    </div>

                    {userLocation && (
                        <div className="map-container">
                            <h3>Locația ta</h3>
                            <div className="map">
                                <p>Coordonatele tale: Lat {userLocation.lat.toFixed(4)}, Lng {userLocation.lng.toFixed(4)}</p>
                                {/* In a real app, you would display a map here using a library like Google Maps or Leaflet */}
                            </div>
                        </div>
                    )}
                </div>

                <div className="contact-form-container">
                    <h2>Trimite-ne un mesaj</h2>

                    {submitted && (
                        <div className="success-message">
                            Mesajul tău a fost trimis cu succes! Te vom contacta în curând.
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="contact-form">
                        <div className="form-group">
                            <label htmlFor="name">Nume</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className={errors.name ? 'error' : ''}
                            />
                            {errors.name && <span className="error-message">{errors.name}</span>}
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={errors.email ? 'error' : ''}
                            />
                            {errors.email && <span className="error-message">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label htmlFor="subject">Subiect</label>
                            <input
                                type="text"
                                id="subject"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                className={errors.subject ? 'error' : ''}
                            />
                            {errors.subject && <span className="error-message">{errors.subject}</span>}
                        </div>

                        <div className="form-group">
                            <label htmlFor="message">Mesaj</label>
                            <textarea
                                id="message"
                                name="message"
                                rows="5"
                                value={formData.message}
                                onChange={handleChange}
                                className={errors.message ? 'error' : ''}
                            ></textarea>
                            {errors.message && <span className="error-message">{errors.message}</span>}
                        </div>

                        <button type="submit" className="submit-btn">Trimite mesajul</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Contact;