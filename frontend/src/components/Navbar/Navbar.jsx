import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';
import logoIt from '../../assets/logo-it.png';

const Navbar = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleLogoutAction = () => {
    localStorage.clear();
    sessionStorage.clear();
    if (onLogout) onLogout();
    navigate('/');
    toggleMenu();
  };

  // Functie care decide daca un link trebuie sa aiba border alb
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/" className="brand-container" onClick={() => setIsOpen(false)}>
          <span className="brand-text text-desktop">Pimp Your Grill</span>
          <span className="brand-text text-mobile">PYG</span>
          <img src={logoIt} alt="Logo" className="nav-logo-overlay" />
        </Link>
      </div>

      <div className="hamburger" onClick={toggleMenu}>
        <span className="bar"></span>
        <span className="bar"></span>
        <span className="bar"></span>
      </div>

      <div className={`nav-links ${isOpen ? 'active' : ''}`}>
        <Link
          to="/best-grills"
          className={`nav-link-item ${isActive('/best-grills') ? 'btn-bordered' : ''}`}
          onClick={toggleMenu}
        >
          Best grills
        </Link>

        {!user ? (
          <>
            <Link
              to="/login"
              className={`nav-link-item ${isActive('/login') ? 'btn-bordered' : ''}`}
              onClick={toggleMenu}
            >
              Login
            </Link>

            <Link
              to="/register"
              className={`nav-link-item ${isActive('/register') ? 'btn-bordered' : ''}`}
              onClick={toggleMenu}
            >
              Register
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/profile"
              className={`nav-link-item ${isActive('/profile') ? 'btn-bordered' : ''}`}
              onClick={toggleMenu}
            >
              Profil
            </Link>

            <button
              onClick={handleLogoutAction}
              className="nav-link-item btn-bordered"
              style={{ background: 'transparent' }}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
