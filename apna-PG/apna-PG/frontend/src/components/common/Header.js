import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaHome } from 'react-icons/fa';

const Header = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const handleLogout = () => {
        logout();
    };

    // This function scrolls the window to the top with a smooth animation
    const handleScrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    return (
        <header className="app-header">
            <div className="header-container">
                {/* The onClick handler is added here */}
                <Link to="/" className="logo" onClick={handleScrollToTop}>
                    <span className="logo-icon"><FaHome /></span>
                    <span className="logo-text">Apna PG</span>
                </Link>
                
                <div className="header-subtitle">
                    <span>Find Your Perfect Stay</span>
                </div>
                
                <nav className="header-nav">
                    {user ? (
                        <div className="user-menu">
                            <span className="welcome-text">Welcome, {user.fullName}</span>
                            <Link 
                                to="/dashboard" 
                                className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
                            >
                                Dashboard
                            </Link>
                            <Link 
                                to="/" 
                                className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
                                Search PGs
                            </Link>
                            <button onClick={handleLogout} className="logout-button">
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="auth-links">
                            <Link 
                                to="/login" 
                                className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
                            >
                                Login
                            </Link>
                            <Link 
                                to="/register" 
                                className={`nav-link primary ${location.pathname === '/register' ? 'active' : ''}`}
                            >
                                List Your PG
                            </Link>
                        </div>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;