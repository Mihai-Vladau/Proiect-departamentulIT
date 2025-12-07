import React, { useState } from 'react'; // 1. Am adaugat useState
import { Link } from 'react-router-dom';
import './Register.css'; 

// Importam imaginile (Fundal + Iconite) - ADRESE NEMODIFICATE
import bgImg from '../../../assets/utensils.png'; 
import userIcon from '../../../assets/person.png'; 
import emailIcon from '../../../assets/mail.png'; 
import lockIcon from '../../../assets/lock.png';
import phoneIcon from '../../../assets/phone.png';

const Register = () => {
  // 2. State pentru datele din formular
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  // 3. State pentru erori
  const [error, setError] = useState('');

  // Functie care actualizeaza state-ul cand scrii in input
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Stergem eroarea cand utilizatorul incepe sa corecteze
    if (error) setError('');
  };

  // 4. Functia de Validare si Trimitere
  // 4. Functia de Validare si Trimitere (Frontend -> Backend)
  const handleSubmit = async (e) => { // <--- Am adaugat 'async'
    e.preventDefault();

    const { fullName, phone, email, password, confirmPassword } = formData;

    // --- VALIDARI FRONTEND (Ramase la fel pentru rapiditate) ---
    const phoneRegex = /^07\d{8}$/;
    if (!phoneRegex.test(phone)) {
      setError("Numărul de telefon este invalid! (Trebuie să înceapă cu 07 și să aibă 10 cifre)");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Te rog introdu o adresă de email validă!");
      return;
    }

    if (password !== confirmPassword) {
      setError("Parolele nu se potrivesc!");
      return;
    }

    if (password.length < 6) {
      setError("Parola trebuie să aibă minim 6 caractere!");
      return;
    }

    try {
      // Stergem eroarea inainte de request
      setError(''); 

      // Trimitem cererea catre serverul tau (Portul 5000)
      const response = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          password // Nu trimitem confirmPassword la server
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Daca serverul raspunde cu eroare (ex: email existent), o afisam
        throw new Error(data.message || 'Ceva nu a mers bine.');
      }

      // Daca totul e OK:
      alert("🎉 " + data.message);
      
      // Aici poti redirectiona utilizatorul catre Login
       window.location.href = '/login'; 

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="register-page">
      
      {/* 1. FUNDALUL */}
      <div className="register-bg-wrapper">
        <img src={bgImg} alt="Background" className="register-bg-img" />
      </div>

      {/* 2. CARDUL DE REGISTER */}
      <div className="register-card">
        
        <h2 className="register-title">
          Gata să devii șef pe grătare?
        </h2>

        <form className="register-form">
          
          {/* Input Nume */}
          <div className="input-group">
            <img src={userIcon} alt="User" className="input-icon-img" />
            <input 
              type="text" 
              name="fullName" // Important pentru handleChange
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Full Name" 
              className="register-input" 
            />
          </div>

          {/* Input Telefon */}
          <div className="input-group">
            <img src={phoneIcon} alt="Phone" className="input-icon-img" />
            <input 
              type="tel" 
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Telephone" 
              className="register-input" 
            />
          </div>

          {/* Input Email */}
          <div className="input-group">
            <img src={emailIcon} alt="Email" className="input-icon-img" />
            <input 
              type="email" 
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="E-mail" 
              className="register-input" 
            />
          </div>

          {/* Input Password */}
          <div className="input-group">
            <img src={lockIcon} alt="Password" className="input-icon-img" />
            <input 
              type="password" 
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password" 
              className="register-input" 
            />
          </div>

          {/* Input Confirm Password */}
          <div className="input-group">
            <img src={lockIcon} alt="Confirm Password" className="input-icon-img" />
            <input 
              type="password" 
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password" 
              className="register-input" 
            />
          </div>

          {error && (
            <p style={{ color: '#ff6666', fontSize: '0.9rem', marginBottom: '10px', fontWeight: 'bold' }}>
              ⚠️ {error}
            </p>
          )}

          <button type="button" onClick={handleSubmit} className="btn-submit">
            Sign Up
          </button>

        </form>

        <div className="register-footer">
            <p className="has-account-text">
              Already have an account? <Link to="/login" className="link-login">Log in</Link>
            </p>
        </div>

      </div>
    </div>
  );
};

export default Register;