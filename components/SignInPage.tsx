import React, { useState } from 'react';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { EnvelopeIcon } from './icons/EnvelopeIcon';
import { LockClosedIcon } from './icons/LockClosedIcon';

interface SignInPageProps {
  onSignIn: () => void;
  onBack: () => void;
}

const SignInPage: React.FC<SignInPageProps> = ({ onSignIn, onBack }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill out all fields.');
      return;
    }
    
    // In a real app, you would validate credentials against a server.
    // Here, we just trigger the onSignIn callback.
    onSignIn();
  };

  return (
    <div className="bg-brand-dark text-white min-h-screen flex flex-col">
      <header className="p-4 flex items-center gap-4 flex-shrink-0">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10">
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <AmalaLogoIcon className="w-7 h-7 text-brand-orange" />
          <h1 className="text-xl font-bold">Sign In</h1>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Welcome Back!</h2>
            <p className="text-gray-400">Sign in to continue your journey.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3"><EnvelopeIcon className="w-5 h-5 text-gray-400" /></span>
                <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-brand-dark-gray border border-white/20 rounded-lg py-3 pl-10 pr-3 text-white focus:ring-2 focus:ring-brand-orange focus:border-brand-orange" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label htmlFor="password"className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3"><LockClosedIcon className="w-5 h-5 text-gray-400" /></span>
                <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-brand-dark-gray border border-white/20 rounded-lg py-3 pl-10 pr-3 text-white focus:ring-2 focus:ring-brand-orange focus:border-brand-orange" placeholder="••••••••" />
              </div>
            </div>

            {error && <p className="text-sm text-red-400 text-center">{error}</p>}

            <div>
              <button type="submit" className="w-full bg-brand-orange text-white font-semibold px-6 py-3 rounded-xl hover:bg-orange-600 transition-colors shadow-lg text-lg">
                Sign In
              </button>
            </div>
            
            <p className="text-sm text-gray-400 text-center">
                Don't have an account?{' '}
                <button type="button" onClick={() => { /* In a real app, this would navigate to the sign-up page */ }} className="font-medium text-brand-orange hover:underline">
                    Sign up
                </button>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
};

export default SignInPage;