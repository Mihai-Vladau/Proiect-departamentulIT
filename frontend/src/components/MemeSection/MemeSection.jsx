import React from 'react';
import './MemeSection.css';

import memeImg from '../../assets/peter-meme.png'; 

const MemeSection = () => {
  return (
    <section className="meme-section">
      <img 
        src={memeImg} 
        alt="Meme Peter Griffin" 
        className="meme-full-img" 
      />
    </section>
  );
};

export default MemeSection;