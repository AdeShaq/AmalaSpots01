import React from 'react';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';

const SplashScreen: React.FC = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-brand-cream animate-pulse">
      <AmalaLogoIcon className="w-24 h-24 text-brand-orange" />
    </div>
  );
};

export default SplashScreen;
