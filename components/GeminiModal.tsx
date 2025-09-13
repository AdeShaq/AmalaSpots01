import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';
import { CloseIcon } from './icons/CloseIcon';
// Fix: Import GroundingChunk from types.ts and remove local definition
import { AmalaSpot, GroundingChunk } from '../types';

interface GeminiModalProps {
  isOpen: boolean;
  isLoading: boolean;
  spots: AmalaSpot[];
  sources: GroundingChunk[] | null;
  error: string | null;
  onClose: () => void;
}

const GeminiModal: React.FC<GeminiModalProps> = ({ isOpen, isLoading, spots, sources, error, onClose }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      aria-modal="true"
      role="dialog"
    >
      <div className="bg-brand-dark-gray border border-white/10 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col transform transition-all">
        <header className="p-4 border-b border-white/10 flex justify-between items-center flex-shrink-0">
          <div className="flex items-center gap-3">
            <SparklesIcon className="w-6 h-6 text-brand-orange" />
            <h2 className="text-lg font-semibold text-white">AI-Sourced Spots</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-white/10 hover:text-white" aria-label="Close modal">
             <CloseIcon className="w-6 h-6" />
          </button>
        </header>
        
        <div className="p-6 flex-grow overflow-y-auto">
          {isLoading && (
            <div className="flex flex-col items-center justify-center text-center text-gray-300 gap-4 h-full">
              <AmalaLogoIcon className="w-16 h-16 text-brand-orange animate-pulse" />
              <p className="font-semibold text-lg">Our AI is finding the most popular spots...</p>
              <p className="text-sm">Please wait while we scan the web and socials.</p>
            </div>
          )}
          {error && <div className="text-red-400 text-center p-4 bg-red-900/50 rounded-lg">{error}</div>}
          
          {!isLoading && !error && spots.length > 0 && (
            <div className="space-y-4">
              {spots.map((spot) => (
                <div key={spot.place_id} className="bg-brand-dark/50 p-4 rounded-lg flex gap-4 items-start">
                  <img 
                    src={spot.imageUrls?.[0] || `https://picsum.photos/seed/${spot.place_id}/400/400`} 
                    alt={spot.name}
                    className="w-24 h-24 md:w-32 md:h-32 rounded-md object-cover flex-shrink-0 bg-brand-dark"
                    onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${spot.place_id}/400/400`; }}
                  />
                  <div>
                    <h3 className="font-bold text-lg text-white mb-1">{spot.name}</h3>
                    <p className="text-sm text-gray-300 leading-relaxed">{spot.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && !error && spots.length === 0 && (
             <div className="text-center text-gray-400">
                <p>The AI couldn't find specific spots for your search.</p>
                <p>Try being more specific, or continue to the map to see results from Google Maps.</p>
            </div>
          )}

           {sources && sources.length > 0 && (
            <div className="mt-6 pt-4 border-t border-white/10">
              <h3 className="font-semibold text-white mb-2">Sources:</h3>
              <ul className="list-disc list-inside space-y-1">
                {sources.map((source, index) => 
                  // Fix: Check for source.web.uri before rendering to avoid broken links
                  source.web && source.web.uri ? (
                    <li key={index}>
                      <a href={source.web.uri} rel="noopener noreferrer" className="text-brand-orange/90 hover:text-brand-orange underline text-sm">
                        {source.web.title || source.web.uri}
                      </a>
                    </li>
                  ) : null
                )}
              </ul>
            </div>
          )}
        </div>

        <footer className="p-4 border-t border-white/10 flex justify-end flex-shrink-0">
          <button 
            onClick={onClose}
            className="bg-brand-orange text-white font-semibold px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-lg"
          >
            View Registered Spots with AmalaSpots
          </button>
        </footer>
      </div>
    </div>
  );
};

export default GeminiModal;