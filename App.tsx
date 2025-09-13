import React, { useState, useEffect } from 'react';
import { ScreenState, User } from './types';
import SplashScreen from './components/SplashScreen';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import SignUpPage from './components/SignUpPage';
import SignInPage from './components/SignInPage'; // Import the new SignInPage

const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenState>(ScreenState.LOADING);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Show splash screen, then check for a saved session.
    const timer = setTimeout(() => {
      try {
        const savedUser = localStorage.getItem('amalaUser');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
          setScreen(ScreenState.LOGGED_IN);
        } else {
          setScreen(ScreenState.LOGGED_OUT);
        }
      } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        setScreen(ScreenState.LOGGED_OUT);
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const handleGuestLogin = () => {
    // For "Find Amala" button - create a temporary guest user.
    // This session is NOT saved to localStorage.
    const guestUser: User = {
      name: 'Guest',
      isVerified: false,
      avatarUrl: 'https://i.pravatar.cc/150?u=guest'
    };
    setUser(guestUser);
    setScreen(ScreenState.LOGGED_IN);
  };
  
  const handleGoToSignIn = () => {
    setScreen(ScreenState.SIGNING_IN);
  };
  
  const handleSignIn = () => {
    // For the actual sign-in page - create a persistent user session.
    const signedInUser: User = {
      name: 'Sophia',
      isVerified: true, // Signed-in users are treated as verified for this flow
      avatarUrl: 'https://picsum.photos/seed/sophia/100/100',
      email: 'sophia@example.com'
    };
    setUser(signedInUser);
    localStorage.setItem('amalaUser', JSON.stringify(signedInUser));
    setScreen(ScreenState.LOGGED_IN);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('amalaUser');
    setScreen(ScreenState.LOGGED_OUT);
  };
  
  const handleStartSignUp = () => {
    setScreen(ScreenState.SIGNING_UP);
  };

  const handleSignUpComplete = (updatedUser: Partial<User>) => {
    // A guest user is signing up and becoming a real user
    const newUser = { 
        name: updatedUser.name || 'Scout',
        email: updatedUser.email,
        isVerified: true, 
        avatarUrl: 'https://picsum.photos/seed/newuser/100/100'
    };
    setUser(newUser);
    localStorage.setItem('amalaUser', JSON.stringify(newUser));
    setScreen(ScreenState.LOGGED_IN);
  };
  
  const handleBackToLanding = () => {
    setScreen(ScreenState.LOGGED_OUT);
  };

  const renderScreen = () => {
    switch (screen) {
      case ScreenState.LOADING:
        return <SplashScreen />;
      case ScreenState.LOGGED_OUT:
        return <LandingPage onSignInClick={handleGoToSignIn} onGuestLogin={handleGuestLogin} />;
      case ScreenState.LOGGED_IN:
        return user ? <Dashboard user={user} onLogout={handleLogout} onStartSignUp={handleStartSignUp} /> : <LandingPage onSignInClick={handleGoToSignIn} onGuestLogin={handleGuestLogin} />;
      case ScreenState.SIGNING_UP:
        return <SignUpPage onSignUp={handleSignUpComplete} onBack={handleBackToLanding} />;
      case ScreenState.SIGNING_IN:
        return <SignInPage onSignIn={handleSignIn} onBack={handleBackToLanding} />;
      default:
        return <LandingPage onSignInClick={handleGoToSignIn} onGuestLogin={handleGuestLogin} />;
    }
  };

  return <div className="font-sans antialiased">{renderScreen()}</div>;
};

export default App;