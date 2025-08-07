// src/components/Footer.js
import React from 'react';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-section">
                    <h3>EduSmart</h3>
                    <p>Platforma educațională care conectează studenți și profesori pasionați</p>
                </div>

                <div className="footer-section">
                    <h3>Link-uri rapide</h3>
                    <ul>
                        <li><a href="/">Acasă</a></li>
                        <li><a href="/courses">Cursuri</a></li>
                        <li><a href="/about">Despre noi</a></li>
                        <li><a href="/contact">Contact</a></li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h3>Contact</h3>
                    <p><i className="fas fa-map-marker-alt"></i> Strada Academiei nr. 14, București</p>
                    <p><i className="fas fa-phone"></i> +40 21 123 4567</p>
                    <p><i className="fas fa-envelope"></i> contact@edusmart.ro</p>
                </div>

                <div className="footer-section">
                    <h3>Urmărește-ne</h3>
                    <div className="social-links">
                        <a href="#"><i className="fab fa-facebook"></i></a>
                        <a href="#"><i className="fab fa-twitter"></i></a>
                        <a href="#"><i className="fab fa-instagram"></i></a>
                        <a href="#"><i className="fab fa-linkedin"></i></a>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; {new Date().getFullYear()} EduSmart. Toate drepturile rezervate.</p>
            </div>
        </footer>
    );
};

export default Footer;