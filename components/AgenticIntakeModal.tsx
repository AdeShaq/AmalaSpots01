import React, { ReactNode } from 'react';
import { CloseIcon } from './icons/CloseIcon';

interface AgenticIntakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title: string;
}

const AgenticIntakeModal: React.FC<AgenticIntakeModalProps> = ({ isOpen, onClose, children, title }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 transition-opacity duration-300" onClick={onClose}>
      <div
        className="bg-brand-dark-gray rounded-2xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-4 md:p-6 border-b border-white/10 flex justify-between items-center flex-shrink-0">
          <h2 className="text-xl md:text-2xl font-bold text-white">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors">
            <CloseIcon className="w-6 h-6" />
          </button>
        </header>
        
        <main className="flex-grow overflow-y-auto">
          {children}
        </main>

        <footer className="p-4 border-t border-white/10 flex-shrink-0 bg-brand-dark-gray/80 backdrop-blur-sm sticky bottom-0">
          <div className="max-w-4xl mx-auto flex justify-center">
            <a
              href="https://amala-spot-map.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto bg-brand-orange text-white font-semibold px-6 py-3 rounded-xl hover:bg-orange-600 transition-colors shadow-lg flex items-center justify-center gap-2 text-lg"
            >
              View other registered spots
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AgenticIntakeModal;
