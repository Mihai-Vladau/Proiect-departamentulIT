import React from 'react';
import './Hero.css';
import utensilsImg from '../../assets/utensils.png'; 
import textImg from '../../assets/logo-text.png';

const Hero = () => {
  return (
    <section className="hero-section">
      <div className="hero-composition">
          <img src={utensilsImg} alt="Background" className="layer-utensils" />
          <img src={textImg} alt="Logo" className="layer-text" />
      </div>
    </section>
  );
};
export default Hero;