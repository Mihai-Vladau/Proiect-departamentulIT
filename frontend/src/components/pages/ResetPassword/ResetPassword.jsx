import React, { useState, useEffect } from 'react';
import './ResetPassword.css';
import { useNavigate } from 'react-router-dom';
import bgImg from '../../../assets/utensils.png';

const ResetPassword = () => {
  const [token, setToken] = useState('');
  const [passwords, setPasswords] = useState({
    password: '',
    confirm: '',
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Luam token-ul din query string (?token=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('token');
    if (!t) {
      setStatus({
        type: 'error',
        message: 'Lipsă token. Te rugăm să accesezi link-ul din email.',
      });
    } else {
      setToken(t);
    }
  }, []);

  const handleChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
    if (status.message) setStatus({ type: '', message: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      setStatus({
        type: 'error',
        message: 'Token lipsă sau invalid.',
      });
      return;
    }

    if (!passwords.password || !passwords.confirm) {
      setStatus({
        type: 'error',
        message: 'Te rog completează ambele câmpuri.',
      });
      return;
    }

    if (passwords.password !== passwords.confirm) {
      setStatus({
        type: 'error',
        message: 'Parolele nu se potrivesc.',
      });
      return;
    }

    if (passwords.password.length < 6) {
      setStatus({
        type: 'error',
        message: 'Parola trebuie să aibă minim 6 caractere.',
      });
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password: passwords.password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Eroare la schimbarea parolei.');
      }

      setStatus({
        type: 'success',
        message: data.message || 'Parola a fost schimbată cu succes.',
      });

      // Dupa cateva secunde, il ducem la login
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-page">
      <div className="reset-bg-wrapper">
        <img src={bgImg} alt="Background" className="reset-bg-img" />
      </div>

      <div className="reset-card">
        <h2 className="reset-title">Resetează-ți parola</h2>
        <p className="reset-subtitle">
          Introdu o parolă nouă pentru contul tău Pimp Your Grill.
        </p>

        <form className="reset-form" onSubmit={handleSubmit}>
          <input
            type="password"
            name="password"
            placeholder="New password"
            className="reset-input"
            value={passwords.password}
            onChange={handleChange}
          />
          <input
            type="password"
            name="confirm"
            placeholder="Confirm new password"
            className="reset-input"
            value={passwords.confirm}
            onChange={handleChange}
          />

          {status.message && (
            <p
              className={`reset-status ${
                status.type === 'error' ? 'status-error' : 'status-success'
              }`}
            >
              {status.message}
            </p>
          )}

          <button type="submit" className="btn-submit" disabled={loading || !token}>
            {loading ? 'Se actualizează...' : 'Schimbă parola'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
