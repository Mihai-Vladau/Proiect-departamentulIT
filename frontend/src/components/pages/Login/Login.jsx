import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

import bgImg from '../../../assets/utensils.png';
import emailIcon from '../../../assets/mail.png';
import lockIcon from '../../../assets/lock.png';

// Primim functia onLogin din App.jsx
const Login = ({ onLogin }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { email, password } = formData;

    if (!email || !password) {
      setError('Te rog completează toate câmpurile!');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Eroare la autentificare');
      }

      // Trimitem si flag-ul rememberMe la App
      onLogin(data, rememberMe);

      alert('Bine ai revenit, ' + data.user.fullName + '!');
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg-wrapper">
        <img src={bgImg} alt="Background" className="login-bg-img" />
      </div>

      <div className="login-card">
        <h2 className="login-title">
          Bine ai revenit <br /> mare grătaragiu!
        </h2>

        <form className="login-form">
          <div className="input-group">
            <img src={emailIcon} alt="Email" className="input-icon-img" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="E-mail"
              className="login-input"
            />
          </div>

          <div className="input-group">
            <img src={lockIcon} alt="Password" className="input-icon-img" />
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              className="login-input"
            />
          </div>

          {/* Remember me */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              gap: '8px',
              marginBottom: '10px',
              fontSize: '0.9rem',
            }}
          >
            <input
              id="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{ cursor: 'pointer' }}
            />
            <label htmlFor="rememberMe" style={{ cursor: 'pointer' }}>
              Remember me
            </label>
          </div>

          {error && (
            <p
              style={{
                color: '#ff6666',
                fontSize: '0.9rem',
                marginBottom: '10px',
                fontWeight: 'bold',
              }}
            >
              ⚠️ {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            className="btn-submit"
          >
            Log in
          </button>
        </form>

        <div className="login-footer">
          <Link to="/forgot-password" className="link-forgot">
            Forgot password
          </Link>
          <p className="no-account-text">
            No account? Press here to{' '}
            <Link to="/register" className="link-signup">
              sign up
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
