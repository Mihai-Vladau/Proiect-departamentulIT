import React from 'react';

import Hero from '../Hero/Hero';
import CtaBanner from '../CtaBanner/CtaBanner';
import MemeSection from '../MemeSection/MemeSection';

const Home = () => {
  return (
    <div className="page-wrapper">
      <Hero />
      <CtaBanner />
      <MemeSection />
    </div>
  );
};

export default Home;