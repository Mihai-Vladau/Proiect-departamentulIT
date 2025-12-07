import React from 'react';
import './Footer.css';

import socialImg from '../../assets/icons.png'; 

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <h3 className="footer-title">Contact</h3>
        <img src={socialImg} alt="Social Media" className="icons" />
      </div>
    </footer>
  );
};

export default Footer;