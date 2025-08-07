// src/pages/AboutUs.js
import React from 'react';
import './AboutUs.css';

const AboutUs = () => {
    return (
        <div className="about-page">
            <section className="about-hero">
                <h1>Despre EduSmart</h1>
                <p>Platforma educațională care conectează studenți și profesori pasionați</p>
            </section>

            <section className="about-content">
                <div className="about-section">
                    <h2>Misiunea noastră</h2>
                    <p>
                        EduSmart a fost creată cu misiunea de a facilita accesul la educație de calitate
                        pentru toți cei dornici să învețe. Credem în puterea cunoașterii și în importanța
                        dezvoltării continue, atât personale, cât și profesionale.
                    </p>
                </div>

                <div className="about-section">
                    <h2>Echipa noastră</h2>
                    <p>
                        Suntem o echipă de profesioniști în educație și tehnologie, dedicați creării
                        unei experiențe de învățare intuitive, accesibile și eficiente. Experții noștri
                        sunt mereu la curent cu cele mai noi tendințe din domeniile lor de activitate.
                    </p>
                    <div className="team-grid">
                        <div className="team-member">
                            <div className="member-photo"></div>
                            <h4>Ana Popescu</h4>
                            <p>Fondator & CEO</p>
                        </div>
                        <div className="team-member">
                            <div className="member-photo"></div>
                            <h4>Mihai Ionescu</h4>
                            <p>Director Academic</p>
                        </div>
                        <div className="team-member">
                            <div className="member-photo"></div>
                            <h4>Elena Radu</h4>
                            <p>Director Tehnologie</p>
                        </div>
                    </div>
                </div>

                <div className="about-section">
                    <h2>Valorile noastre</h2>
                    <div className="values-grid">
                        <div className="value-item">
                            <h3>Excelență academică</h3>
                            <p>Ne asigurăm că toate cursurile respectă cele mai înalte standarde de calitate.</p>
                        </div>
                        <div className="value-item">
                            <h3>Inovație</h3>
                            <p>Adoptăm tehnologii și metode noi pentru a îmbunătăți constant experiența de învățare.</p>
                        </div>
                        <div className="value-item">
                            <h3>Incluziune</h3>
                            <p>Oferim acces la educație pentru toți, indiferent de locație sau resurse.</p>
                        </div>
                        <div className="value-item">
                            <h3>Comunitate</h3>
                            <p>Creăm o comunitate puternică de studenți și profesori care se sprijină reciproc.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AboutUs;