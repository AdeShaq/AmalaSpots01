import React, { useState } from 'react';
import { AmalaSpot, GroundingChunk } from '../types';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { TrendingUpIcon } from './icons/TrendingUpIcon';
import { MapPinIcon } from './icons/MapPinIcon';
import { StarIcon } from './icons/StarIcon';
import SpotDetailModal from './SpotDetailModal';

interface AISuggestionsPageProps {
  geminiSpots: AmalaSpot[];
  isGeminiLoading: boolean;
  geminiError: string | null;
  googlePlacesSpots: AmalaSpot[];
  isGooglePlacesLoading: boolean;
  googlePlacesError: string | null;
  sources: GroundingChunk[] | null;
  onBack: () => void;
  searchTerm: string;
}

const AISuggestionsPage: React.FC<AISuggestionsPageProps> = ({ 
    geminiSpots, isGeminiLoading, geminiError, 
    googlePlacesSpots, isGooglePlacesLoading, googlePlacesError,
    sources, onBack, searchTerm 
}) => {
  const [selectedSpot, setSelectedSpot] = useState<AmalaSpot | null>(null);

  const isAnythingLoading = isGeminiLoading || isGooglePlacesLoading;
  const hasNoResults = !isAnythingLoading && geminiSpots.length === 0 && googlePlacesSpots.length === 0;

  return (
    <>
      <div className="flex flex-col h-screen bg-brand-dark text-white">
        <header className="p-4 border-b border-white/10 flex items-center gap-4 flex-shrink-0">
          <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10" aria-label="Back to search">
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <AmalaLogoIcon className="w-7 h-7 text-brand-orange" />
            <h1 className="text-xl font-bold">Search Results</h1>
          </div>
        </header>

        <main className="flex-grow overflow-y-auto p-4 md:p-6">
          <div className="max-w-4xl mx-auto">
            <p className="text-center text-gray-400 mb-8">
              Displaying results for <span className="font-bold text-white">{searchTerm}</span>.
            </p>
            
            {isAnythingLoading && (
              <div className="flex flex-col items-center justify-center text-center text-gray-300 gap-4 py-16">
                <AmalaLogoIcon className="w-16 h-16 text-brand-orange animate-pulse" />
                <p className="font-semibold text-lg">Searching for the best spots...</p>
                <p className="text-sm">Scanning the web and Google Maps.</p>
              </div>
            )}

            {geminiError && <div className="text-yellow-400 text-center p-4 bg-yellow-900/50 rounded-lg mb-4">{geminiError}</div>}
            {googlePlacesError && <div className="text-red-400 text-center p-4 bg-red-900/50 rounded-lg mb-4">{googlePlacesError}</div>}
            
            {/* AI-Sourced Spots */}
            {!isGeminiLoading && geminiSpots.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-4"><TrendingUpIcon className="w-6 h-6 text-teal-400" /> Trending Spots From The Web</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {geminiSpots.map((spot) => (
                    <button 
                      key={spot.place_id} 
                      onClick={() => setSelectedSpot(spot)}
                      className="bg-brand-dark-gray border border-white/10 rounded-lg overflow-hidden flex flex-col text-left hover:border-brand-orange/50 hover:bg-white/5 transition-all duration-200"
                    >
                      <div className="p-4 flex-grow flex flex-col">
                        <span className="bg-teal-500/20 text-teal-300 text-xs font-semibold px-2 py-1 rounded-full self-start mb-2">From the Web</span>
                        <h3 className="font-bold text-lg text-white mb-2 flex-grow">{spot.name}</h3>
                        <p className="text-sm text-gray-300 leading-relaxed line-clamp-3 mb-3">{spot.description}</p>
                         {spot.vicinity && (
                            <div className="flex items-center gap-2 text-sm text-gray-400 mt-auto pt-3 border-t border-white/10">
                                <MapPinIcon className="w-4 h-4 flex-shrink-0" />
                                <span className="truncate">{spot.vicinity}</span>
                            </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Google Places Spots */}
            {!isGooglePlacesLoading && googlePlacesSpots.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-4"><MapPinIcon className="w-6 h-6 text-green-400" /> Spots on Google Maps</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {googlePlacesSpots.map((spot) => (
                    <button 
                      key={spot.place_id} 
                      onClick={() => setSelectedSpot(spot)}
                      className="bg-brand-dark-gray border border-white/10 rounded-lg p-4 flex gap-4 items-center text-left hover:border-brand-orange/50 hover:bg-white/5 transition-all duration-200"
                    >
                      <img 
                        src={spot.photos?.[0]?.getUrl() || `https://picsum.photos/seed/${spot.place_id}/200/200`} 
                        alt={spot.name} 
                        className="w-16 h-16 rounded-md object-cover flex-shrink-0 bg-brand-dark"
                        width="64"
                        height="64"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${spot.place_id}/200/200`; }}
                      />
                      <div className="overflow-hidden">
                          <h3 className="font-semibold text-white truncate">{spot.name}</h3>
                          <p className="text-sm text-gray-400 truncate">{spot.vicinity}</p>
                          <div className="flex items-center gap-2 text-sm text-gray-300 mt-1">
                            <StarIcon className="w-4 h-4 text-yellow-400" />
                            <span>{spot.rating} ({spot.user_ratings_total} reviews)</span>
                          </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasNoResults && (
              <div className="text-center text-gray-400 py-16">
                  <p className="text-lg">No spots found for your search.</p>
                  <p>Try being more specific, or submit the first spot in this area!</p>
              </div>
            )}

            {sources && sources.length > 0 && (
              <div className="mt-8 pt-6 border-t border-white/10">
                <h3 className="font-semibold text-white mb-3 text-center">Sources Used by AI</h3>
                <ul className="list-disc list-inside space-y-1 text-center">
                  {sources.map((source, index) => 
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
        </main>

        <footer className="p-4 border-t border-white/10 flex-shrink-0 backdrop-blur-sm bg-brand-dark/50 sticky bottom-0">
          <div className="max-w-4xl mx-auto">
            <button 
              onClick={() => { window.location.href = 'https://amala-spot-map.vercel.app/'; }}
              className="w-full bg-brand-orange text-white font-semibold px-6 py-4 rounded-xl hover:bg-orange-600 transition-colors shadow-lg flex items-center justify-center gap-2 text-lg disabled:bg-gray-500 disabled:cursor-not-allowed"
              disabled={googlePlacesSpots.length === 0}
            >
              {googlePlacesSpots.length > 0 ? 'View Registered Spots with AmalaSpots' : 'No Registered Spots to View'}
              <ChevronRightIcon className="w-6 h-6" />
            </button>
          </div>
        </footer>
      </div>
      <SpotDetailModal spot={selectedSpot} onClose={() => setSelectedSpot(null)} />
    </>
  );
};

export default AISuggestionsPage;