import React, { useState, useEffect } from 'react';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';

interface LandingPageProps {
  onSignInClick: () => void;
  onGuestLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onSignInClick, onGuestLogin }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = [
    'https://res.cloudinary.com/dta4rqdyc/image/upload/v1757780449/Image_fx_xzzczy.png',
    'https://res.cloudinary.com/dta4rqdyc/image/upload/v1757780449/Image_fx_3_bo4or7.png',
    'https://res.cloudinary.com/dta4rqdyc/image/upload/v1757780449/Image_fx_2_fjp3ts.png',
    'https://res.cloudinary.com/dta4rqdyc/image/upload/v1757780449/Image_fx_1_ngjhr1.png'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 2000); // Change image every 2 seconds

    return () => clearInterval(interval); // Cleanup on unmount
  }, [images.length]);

  return (
    <div className="bg-brand-cream text-brand-dark-brown min-h-screen flex flex-col">
      <header className="container mx-auto px-6 py-8">
        <nav className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <AmalaLogoIcon className="w-8 h-8 text-brand-orange" />
            <span className="text-2xl font-bold">AmalaSpots</span>
          </div>
          <div>
            <button
              onClick={onSignInClick}
              className="bg-brand-orange/20 text-brand-orange font-semibold px-5 py-2 rounded-lg text-sm hover:bg-brand-orange/30 transition-colors"
            >
              Sign In
            </button>
          </div>
        </nav>
      </header>

      <main className="flex-grow container mx-auto px-6 flex items-center">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left">
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight mb-6 transition-all duration-300">
              Find Your Perfect Bowl.
            </h1>
            <p className="text-lg md:text-xl text-gray-700 mb-10">
              Join a global community mapping the world's best Amala spots. Crowdsourced and verified by locals.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <button
                onClick={onGuestLogin}
                className="bg-brand-orange text-white font-semibold px-8 py-4 rounded-xl hover:bg-orange-600 transition-all duration-300 shadow-lg text-lg"
              >
                Find Amala
              </button>
            </div>
          </div>
          <div className="flex justify-center items-center transition-all duration-300">
            {/* iPhone Mockup */}
            <div className="relative mx-auto border-gray-800 dark:border-gray-800 bg-gray-800 border-[14px] rounded-[2.5rem] h-[600px] w-[300px] shadow-xl">
                <div className="w-[148px] h-[18px] bg-gray-800 top-0 rounded-b-[1rem] left-1/2 -translate-x-1/2 absolute"></div>
                <div className="h-[46px] w-[3px] bg-gray-800 absolute -left-[17px] top-[124px] rounded-l-lg"></div>
                <div className="h-[46px] w-[3px] bg-gray-800 absolute -left-[17px] top-[178px] rounded-l-lg"></div>
                <div className="h-[64px] w-[3px] bg-gray-800 absolute -right-[17px] top-[142px] rounded-r-lg"></div>
                <div className="rounded-[2rem] overflow-hidden w-full h-full bg-white dark:bg-gray-800 relative">
                    {/* Slideshow Images */}
                    {images.map((src, index) => (
                        <img
                            key={src}
                            src={src}
                            alt={`Amala Spot Screenshot ${index + 1}`}
                            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
                                currentImageIndex === index ? 'opacity-100' : 'opacity-0'
                            }`}
                        />
                    ))}
                </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="container mx-auto px-6 py-8 text-center text-gray-500">
        <p>© 2025 AmalaSpots. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;