import React from 'react';
import { CloseIcon } from './icons/CloseIcon';
import { CheckBadgeIcon } from './icons/CheckBadgeIcon';

interface SignUpPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const SignUpPromptModal: React.FC<SignUpPromptModalProps> = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
      <div className="bg-brand-dark-gray border border-white/10 rounded-2xl shadow-xl w-full max-w-md text-center p-8 transform transition-all">
        <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-brand-orange/20 flex items-center justify-center">
                <CheckBadgeIcon className="w-10 h-10 text-brand-orange" />
            </div>
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-3">Become a Verified Scout</h2>
        <p className="text-gray-300 mb-8">
          Join our community of Amala lovers to submit new finds, verify spots, and share reviews. Help us map the best Amala in the world!
        </p>

        <div className="flex flex-col gap-4">
            <button 
                onClick={onConfirm} 
                className="w-full bg-brand-orange text-white font-semibold px-6 py-3 rounded-xl hover:bg-orange-600 transition-colors shadow-lg text-lg"
            >
                Sign Up Now
            </button>
            <button 
                onClick={onClose} 
                className="w-full bg-transparent text-gray-400 font-medium py-3 rounded-xl hover:bg-white/10 transition-colors"
            >
                Maybe Later
            </button>
        </div>
      </div>
    </div>
  );
};

export default SignUpPromptModal;