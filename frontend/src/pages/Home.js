// src/pages/Home.js
import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
    return (
        <div className="home-page">
            <section className="hero">
                <div className="hero-content">
                    <h1>Platformă de cursuri pentru dezvoltarea ta profesională</h1>
                    <p>Descoperă cursuri de calitate în diverse domenii și dezvoltă-ți abilitățile!</p>
                    <Link to="/courses" className="cta-button">Explorează cursuri</Link>
                </div>
            </section>

            <section className="features">
                <div className="feature-card">
                    <i className="fas fa-laptop-code"></i>
                    <h3>Cursuri actualizate</h3>
                    <p>Conținut mereu la zi cu ultimele tendințe din industrie</p>
                </div>
                <div className="feature-card">
                    <i className="fas fa-chalkboard-teacher"></i>
                    <h3>Profesori experimentați</h3>
                    <p>Învață de la specialiști cu experiență practică</p>
                </div>
                <div className="feature-card">
                    <i className="fas fa-certificate"></i>
                    <h3>Certificate recunoscute</h3>
                    <p>Obține certificări care îți vor îmbogăți CV-ul</p>
                </div>
            </section>

            <section className="domains">
                <h2>Domenii de interes</h2>
                <div className="domain-grid">
                    <div className="domain-item">IT & Programare</div>
                    <div className="domain-item">Design & Multimedia</div>
                    <div className="domain-item">Business & Management</div>
                    <div className="domain-item">Marketing Digital</div>
                    <div className="domain-item">Limbi străine</div>
                    <div className="domain-item">Dezvoltare personală</div>
                </div>
            </section>
        </div>
    );
};

export default Home;