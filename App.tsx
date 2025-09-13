import React, { useState, useEffect } from 'react';
import { ScreenState, User } from './types';
import SplashScreen from './components/SplashScreen';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import SignUpPage from './components/SignUpPage';

const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenState>(ScreenState.LOADING);
  // Mock user state
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setScreen(ScreenState.LOGGED_OUT);
    }, 2500); // Show splash screen for 2.5 seconds

    return () => clearTimeout(timer);
  }, []);

  const handleLogin = () => {
    // When user logs in, create a mock user object.
    // Set isVerified to false to trigger the sign up prompt flow.
    setUser({
      name: 'Sophia',
      isVerified: false,
      avatarUrl: 'https://picsum.photos/seed/sophia/100/100'
    });
    setScreen(ScreenState.LOGGED_IN);
  };

  const handleLogout = () => {
    setUser(null);
    setScreen(ScreenState.LOGGED_OUT);
  };
  
  const handleStartSignUp = () => {
    setScreen(ScreenState.SIGNING_UP);
  };

  const handleSignUpComplete = (updatedUser: Partial<User>) => {
    if (user) {
        setUser({ ...user, ...updatedUser, isVerified: true });
    }
    setScreen(ScreenState.LOGGED_IN);
  };
  
  const handleBackToDashboard = () => {
    setScreen(ScreenState.LOGGED_IN);
  };


  const renderScreen = () => {
    switch (screen) {
      case ScreenState.LOADING:
        return <SplashScreen />;
      case ScreenState.LOGGED_OUT:
        return <LandingPage onLogin={handleLogin} />;
      case ScreenState.LOGGED_IN:
        return user ? <Dashboard user={user} onLogout={handleLogout} onStartSignUp={handleStartSignUp} /> : <LandingPage onLogin={handleLogin} />;
      case ScreenState.SIGNING_UP:
        return user ? <SignUpPage user={user} onSignUp={handleSignUpComplete} onBack={handleBackToDashboard} /> : <LandingPage onLogin={handleLogin} />;
      default:
        return <LandingPage onLogin={handleLogin} />;
    }
  };

  return <div className="font-sans antialiased">{renderScreen()}</div>;
};

export default App;
