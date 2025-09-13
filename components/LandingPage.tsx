import React from 'react';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';

interface LandingPageProps {
  onLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  return (
    <div className="bg-brand-cream text-brand-dark-brown min-h-screen flex flex-col">
      <header className="container mx-auto px-6 py-8">
        <nav className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <AmalaLogoIcon className="w-8 h-8 text-brand-orange" />
            <span className="text-2xl font-bold">AmalaSpots</span>
          </div>
        </nav>
      </header>

      <main className="flex-grow container mx-auto px-6 flex items-center">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left">
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight mb-6">
              Find Your Perfect Bowl.
            </h1>
            <p className="text-lg md:text-xl text-gray-700 mb-10">
              Join a global community mapping the world's best Amala spots. Crowdsourced and verified by locals.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <button onClick={onLogin} className="bg-brand-orange text-white font-semibold px-8 py-4 rounded-xl hover:bg-orange-600 transition-colors shadow-lg text-lg">
                Find Amala
              </button>
              <button onClick={onLogin} className="bg-transparent border-2 border-brand-orange text-brand-orange font-semibold px-8 py-4 rounded-xl hover:bg-orange-50 transition-colors text-lg">
                Register Your Spot
              </button>
            </div>
          </div>
          <div className="flex justify-center items-center">
            <div className="bg-white p-4 rounded-[40px] shadow-2xl">
              <div className="bg-[#E0F2F1] rounded-[32px] overflow-hidden p-6">
                 <div className="bg-white rounded-[24px] shadow-inner p-2 w-72 h-[550px]">
                    <div className="w-full h-full bg-cover bg-center rounded-[18px] flex flex-col justify-between" style={{backgroundImage: "url('https://picsum.photos/300/600?image=106')"}}>
                       <div className="p-4 text-center">
                         <p className="text-brand-dark-brown text-sm font-bold">AmalaSpots</p>
                       </div>
                    </div>
                 </div>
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
