import React from 'react';
import { AmalaSpot, GroundingChunk } from '../types';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface AISuggestionsPageProps {
  spots: AmalaSpot[];
  isLoading: boolean;
  error: string | null;
  sources: GroundingChunk[] | null;
  onViewRegisteredSpots: () => void;
  onBack: () => void;
  searchTerm: string;
}

const AISuggestionsPage: React.FC<AISuggestionsPageProps> = ({ spots, isLoading, error, sources, onViewRegisteredSpots, onBack, searchTerm }) => {
  return (
    <div className="flex flex-col h-screen bg-brand-dark text-white">
      <header className="p-4 border-b border-white/10 flex items-center gap-4 flex-shrink-0">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10">
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <AmalaLogoIcon className="w-7 h-7 text-brand-orange" />
          <h1 className="text-xl font-bold">AI Suggestions</h1>
        </div>
      </header>

      <main className="flex-grow overflow-y-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
           <p className="text-center text-gray-400 mb-6">
            Here are some popular spots the AI found on social media and the web for <span className="font-bold text-white">{searchTerm}</span>.
          </p>
          {isLoading && (
            <div className="flex flex-col items-center justify-center text-center text-gray-300 gap-4 h-full py-16">
              <SparklesIcon className="w-16 h-16 text-brand-orange animate-pulse" />
              <p className="font-semibold text-lg">Our AI is finding the best spots...</p>
              <p className="text-sm">Please wait while we scan Instagram, TikTok, and more.</p>
            </div>
          )}
          {error && <div className="text-red-400 text-center p-4 bg-red-900/50 rounded-lg">{error}</div>}
          
          {!isLoading && !error && spots.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {spots.map((spot) => (
                <div key={spot.place_id} className="bg-brand-dark-gray border border-white/10 rounded-lg overflow-hidden flex flex-col">
                  <img 
                    src={spot.imageUrls?.[0] || `https://picsum.photos/seed/${spot.place_id}/400/300`} 
                    alt={spot.name}
                    className="w-full h-48 object-cover bg-brand-dark"
                    onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${spot.place_id}/400/300`; }}
                  />
                  <div className="p-4 flex-grow flex flex-col">
                    <span className="bg-purple-500/20 text-purple-300 text-xs font-semibold px-2 py-1 rounded-full self-start mb-2">Un-registered</span>
                    <h3 className="font-bold text-lg text-white mb-2 flex-grow">{spot.name}</h3>
                    <p className="text-sm text-gray-300 leading-relaxed line-clamp-3">{spot.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

           {!isLoading && !error && spots.length === 0 && (
             <div className="text-center text-gray-400 py-16">
                <p>The AI couldn't find specific spots for your search.</p>
                <p>Try being more specific, or continue to view registered spots on the map.</p>
            </div>
          )}

          {sources && sources.length > 0 && (
            <div className="mt-8 pt-6 border-t border-white/10">
              <h3 className="font-semibold text-white mb-3 text-center">Sources Used by AI</h3>
              <ul className="list-disc list-inside space-y-1 text-center">
                {sources.map((source, index) => 
                  // Fix: Check for source.web.uri before rendering to avoid broken links
                  source.web && source.web.uri ? (
                    <li key={index}>
                      <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-brand-orange/90 hover:text-brand-orange underline text-sm">
                        {source.web.title || source.web.uri}
                      </a>
                    </li>
                  ) : null
                )}
              </ul>
            </div>
          )}
        </div>
      </main>

      <footer className="p-4 border-t border-white/10 flex-shrink-0 backdrop-blur-sm bg-brand-dark/50 sticky bottom-0">
        <div className="max-w-4xl mx-auto">
          <button 
            onClick={onViewRegisteredSpots}
            className="w-full bg-brand-orange text-white font-semibold px-6 py-4 rounded-xl hover:bg-orange-600 transition-colors shadow-lg flex items-center justify-center gap-2 text-lg"
          >
            View registered spots on Map
            <ChevronRightIcon className="w-6 h-6" />
          </button>
        </div>
      </footer>
    </div>
  );
};

export default AISuggestionsPage;
