import React, { useState } from 'react';
import './ForgotPassword.css';
import { useNavigate } from 'react-router-dom';

import bgImg from '../../../assets/utensils.png';
import emailIcon from '../../../assets/mail.png';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setStatus({ type: 'error', message: 'Te rog introdu adresa de email.' });
      return;
    }

    try {
      setLoading(true);
      setStatus({ type: '', message: '' });

      const response = await fetch('http://localhost:5000/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Eroare la trimiterea emailului.');
      }

      setStatus({
        type: 'success',
        message: data.message || 'Dacă emailul există, vei primi un link de resetare.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'A apărut o eroare.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-bg-wrapper">
        <img src={bgImg} alt="Background" className="forgot-bg-img" />
      </div>

      <div className="forgot-card">
        <h2 className="forgot-title">Ți-ai uitat parola?</h2>
        <p className="forgot-subtitle">
          Introdu adresa de email și îți trimitem un link de resetare.
        </p>

        <form className="forgot-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <img src={emailIcon} alt="Email" className="input-icon-img" />
            <input
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail"
              className="forgot-input"
            />
          </div>

          {status.message && (
            <p
              className={`forgot-status ${
                status.type === 'error' ? 'status-error' : 'status-success'
              }`}
            >
              {status.message}
            </p>
          )}

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Se trimite...' : 'Trimite link-ul de resetare'}
          </button>

          <button
            type="button"
            className="btn-back-login"
            onClick={() => navigate('/login')}
          >
            Înapoi la Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
