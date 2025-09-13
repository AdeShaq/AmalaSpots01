import React, { useState } from 'react';
import { User } from '../types';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { UserCircleIcon } from './icons/UserCircleIcon';
import { EnvelopeIcon } from './icons/EnvelopeIcon';
import { LockClosedIcon } from './icons/LockClosedIcon';

interface SignUpPageProps {
  user: User;
  onSignUp: (updatedUser: Partial<User>) => void;
  onBack: () => void;
}

const SignUpPage: React.FC<SignUpPageProps> = ({ user, onSignUp, onBack }) => {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill out all fields.');
      return;
    }
    if (!agreed) {
      setError('You must agree to the community guidelines.');
      return;
    }

    // In a real app, you'd perform validation and send data to a server.
    // Here, we just update the user state in App.tsx.
    onSignUp({ name, email });
  };

  return (
    <div className="bg-brand-dark text-white min-h-screen flex flex-col">
      <header className="p-4 flex items-center gap-4 flex-shrink-0">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10">
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <AmalaLogoIcon className="w-7 h-7 text-brand-orange" />
          <h1 className="text-xl font-bold">Become a Scout</h1>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Create Your Account</h2>
            <p className="text-gray-400">Join the community to start discovering and sharing.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3"><UserCircleIcon className="w-5 h-5 text-gray-400" /></span>
                <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full bg-brand-dark-gray border border-white/20 rounded-lg py-3 pl-10 pr-3 text-white focus:ring-2 focus:ring-brand-orange focus:border-brand-orange" placeholder="Sophia" />
              </div>
            </div>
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

            <div className="flex items-start">
              <div className="flex items-center h-5">
                <input id="terms" aria-describedby="terms-description" name="terms" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="w-4 h-4 text-brand-orange bg-gray-700 border-gray-600 rounded focus:ring-brand-orange" />
              </div>
              <div className="ml-3 text-sm">
                <label htmlFor="terms" className="text-gray-300">I agree to the <a href="#" className="text-brand-orange hover:underline">Community Guidelines</a></label>
              </div>
            </div>

            {error && <p className="text-sm text-red-400 text-center">{error}</p>}

            <div>
              <button type="submit" className="w-full bg-brand-orange text-white font-semibold px-6 py-3 rounded-xl hover:bg-orange-600 transition-colors shadow-lg text-lg">
                Create Account
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default SignUpPage;
