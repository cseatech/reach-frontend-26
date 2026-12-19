import React from 'react';
import { AbacusSection } from '../components/about/AbacusSection';

export const AboutPage: React.FC = () => {
  return (
    <div className="abacus-page">
      {/* <div className="abacus-page__backdrop" aria-hidden="true">
        <img
          src="/bg.jpeg"
          alt=""
          className="abacus-page__bg-img"
          decoding="async"
          draggable={false}
        /> 
        <div className="abacus-page__scrim" /> 
      </div> */}
      <AbacusSection />
    </div>
  );
};
