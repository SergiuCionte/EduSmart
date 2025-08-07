// src/components/Navbar.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ user, handleLogout }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/courses?search=${searchTerm}`);
    };

    return (
        <nav className="navbar">
            <div className="logo">
                <Link to="/">EduSmart</Link>
            </div>

            <div className="search-bar">
                <form onSubmit={handleSearch}>
                    <input
                        type="text"
                        placeholder="Caută cursuri..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button type="submit">
                        <i className="fas fa-search"></i>
                    </button>
                </form>
            </div>

            <div className="nav-links">
                <Link to="/">Acasă</Link>
                <Link to="/courses">Cursuri</Link>
                <Link to="/about">Despre noi</Link>
                <Link to="/contact">Contact</Link>

                {!user ? (
                    <>
                        <Link to="/login" className="auth-link">Logare</Link>
                        <Link to="/register" className="auth-link">Înregistrare</Link>
                    </>
                ) : (
                    <>
                        {user.role === 'profesor' ? (
                            <Link to="/professor-dashboard">Panou profesor</Link>
                        ) : (
                            <Link to="/student-dashboard">Panou student</Link>
                        )}
                        <button onClick={handleLogout} className="logout-btn">Delogare</button>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;