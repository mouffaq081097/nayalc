'use client';

import React, { createContext, useContext, useState } from 'react';

const HeaderContext = createContext();

export const HeaderProvider = ({ children }) => {
  const [subHeader, setSubHeader] = useState(null);
  // The current hero slide's text colour ('light' | 'dark'): the see-through
  // header over the hero follows it, so the logo and icons stay readable on
  // light photos (HeroSection sets it, Header reads it)
  const [heroTone, setHeroTone] = useState('light');

  return (
    <HeaderContext.Provider value={{ subHeader, setSubHeader, heroTone, setHeroTone }}>
      {children}
    </HeaderContext.Provider>
  );
};

export const useHeader = () => {
  const context = useContext(HeaderContext);
  if (!context) {
    throw new Error('useHeader must be used within a HeaderProvider');
  }
  return context;
};
