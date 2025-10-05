import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaHome } from 'react-icons/fa';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    // This function scrolls the window to the top with a smooth animation
    const handleScrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    return (
        <footer className="app-footer">
            <div className="footer-container">
                <div className="footer-top">
                    <div className="footer-brand">
                        {/* The onClick handler is added here */}
                        <Link to="#" className="logo" onClick={handleScrollToTop}>
                            <span className="logo-icon"><FaHome /></span>
                            <span className="logo-text">Apna PG</span>
                        </Link>
                        <p className="footer-tagline">Your next stay, simplified.</p>
                    </div>
                    <div className="footer-links">
                        <h4>Quick Links</h4>
                        <ul>
                            <li><Link to="/about"> About Us</Link></li>
                            <li><Link to="/contact"> Contact</Link></li>
                            <li><Link to="/faq"> FAQ</Link></li>
                            <li><Link to="/privacy-policy"> Privacy Policy</Link></li>
                        </ul>
                    </div>
                    <div className="footer-social">
                        <h4>Follow Us</h4>
                        <div className="social-icons">
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"><FaFacebook /></a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"><FaTwitter /></a>
                            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"><FaInstagram /></a>
                            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"><FaLinkedin /></a>
                        </div>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>&copy; {currentYear} Apna PG. All Rights Reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;