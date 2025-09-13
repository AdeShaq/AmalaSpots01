
import React, { useState, useEffect } from 'react';
import { ScreenState } from './types';
import SplashScreen from './components/SplashScreen';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenState>(ScreenState.LOADING);

  useEffect(() => {
    const timer = setTimeout(() => {
      setScreen(ScreenState.LOGGED_OUT);
    }, 2500); // Show splash screen for 2.5 seconds

    return () => clearTimeout(timer);
  }, []);

  const handleLogin = () => {
    setScreen(ScreenState.LOGGED_IN);
  };

  const handleLogout = () => {
    setScreen(ScreenState.LOGGED_OUT);
  };

  const renderScreen = () => {
    switch (screen) {
      case ScreenState.LOADING:
        return <SplashScreen />;
      case ScreenState.LOGGED_OUT:
        return <LandingPage onLogin={handleLogin} />;
      case ScreenState.LOGGED_IN:
        return <Dashboard onLogout={handleLogout} />;
      default:
        return <LandingPage onLogin={handleLogin} />;
    }
  };

  return <div className="font-sans antialiased">{renderScreen()}</div>;
};

export default App;
