import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import Navbar from './Navbar/Navbar';
import Footer from './Footer/Footer';

import Home from './pages/Home';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Profile from './pages/Profile/Profile';
import PostGrill from './pages/PostGrill/PostGrill';
import BestGrills from './pages/BestGrills/BestGrills';
import ForgotPassword from './pages/ForgotPassword/ForgotPassword';
import ResetPassword from './pages/ResetPassword/ResetPassword';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Incercam intai din localStorage (remember me), apoi din sessionStorage
    const storedUser =
      localStorage.getItem('user') || sessionStorage.getItem('user');
    const storedToken =
      localStorage.getItem('token') || sessionStorage.getItem('token');

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // serverResponse = { user, token, message }
  // rememberMe = true => localStorage, false => sessionStorage
  const handleLogin = (serverResponse, rememberMe = false) => {
    console.log('HandleLogin a primit:', serverResponse, 'rememberMe:', rememberMe);

    const { user, token } = serverResponse;

    // stergem vechiul user/token din ambele storage-uri ca sa nu se bata cap in cap
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');

    const storage = rememberMe ? localStorage : sessionStorage;

    if (token) {
      storage.setItem('token', token);
    }

    if (user) {
      storage.setItem('user', JSON.stringify(user));
      setUser(user);
    }
  };

  const handleLogout = () => {
    // Stergem tot la logout din ambele storage-uri
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
    setUser(null);
  };

  return (
    <Router>
      <div className="app-container">
        <Navbar user={user} onLogout={handleLogout} />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/best-grills" element={<BestGrills />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route
              path="/login"
              element={
                !user ? (
                  <Login onLogin={handleLogin} />
                ) : (
                  <Navigate to="/" />
                )
              }
            />

            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route
              path="/profile"
              element={user ? <Profile /> : <Navigate to="/login" />}
            />

            <Route
              path="/post-grill"
              element={user ? <PostGrill /> : <Navigate to="/login" />}
            />

            <Route path="/register" element={<Register />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
