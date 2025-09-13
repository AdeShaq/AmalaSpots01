
import React, { useState } from 'react';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';
import { StarIcon } from './icons/StarIcon';
import { ClockIcon } from './icons/ClockIcon';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { PaperAirplaneIcon } from './icons/PaperAirplaneIcon';
import { PencilSquareIcon } from './icons/PencilSquareIcon';
import { CheckBadgeIcon } from './icons/CheckBadgeIcon';
import { AmalaSpot } from '../types';
import MapResults from './MapResults';

interface DashboardProps {
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [isSearching, setIsSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<AmalaSpot[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 6.5244, lng: 3.3792 }); // Default to Lagos

  const performSearch = (request: any) => {
    if (!window.google) {
      setError("Map services are not available right now. Please try again later.");
      return;
    }
    
    const mapDiv = document.createElement('div');
    const placesService = new window.google.maps.places.PlacesService(mapDiv);

    setIsLoading(true);
    setError(null);

    const callback = (results: AmalaSpot[] | null, status: string) => {
      setIsLoading(false);
      if (status === 'OK' && results) {
        setSearchResults(results as AmalaSpot[]);
        if (results[0]?.geometry?.location) {
          setMapCenter({
            lat: results[0].geometry.location.lat(),
            lng: results[0].geometry.location.lng(),
          });
        }
        setIsSearching(true);
      } else if (status === 'ZERO_RESULTS') {
        setError('No Amala spots found. Try a different search.');
        setSearchResults([]);
        setIsSearching(true);
      } else {
        setError('Failed to fetch data. Please try again later.');
        console.error('PlacesService failed with status:', status);
      }
    };

    if (request.query) {
        placesService.textSearch(request, callback);
    } else {
        placesService.nearbySearch(request, callback);
    }
  };

  const handleFindNearMe = () => {
    if (!window.google || !navigator.geolocation) {
      setError('Map services or geolocation are not available. Please enable location services and try again.');
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const userLocation = { lat: latitude, lng: longitude };
        setMapCenter(userLocation);
        performSearch({
          location: userLocation,
          radius: 5000, // 5km radius
          keyword: 'amala',
        });
      },
      (err) => {
        setIsLoading(false);
        setError('Could not get your location. Please enable location services.');
        console.error(err);
      }
    );
  };
  
  const handleTextSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchTerm.trim() !== '') {
        performSearch({
            query: searchTerm.trim() + ' amala',
        });
    }
  };


  if (isSearching) {
    return <MapResults 
              results={searchResults}
              isLoading={isLoading}
              error={error}
              onBack={() => setIsSearching(false)}
              center={mapCenter}
            />;
  }

  return (
    <div className="bg-brand-dark text-white min-h-screen flex flex-col">
      <header className="container mx-auto px-6 py-8">
        <nav className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <AmalaLogoIcon className="w-8 h-8 text-brand-orange" />
            <span className="text-2xl font-bold">AmalaSpots</span>
          </div>
          <button onClick={onLogout} className="w-12 h-12 rounded-full overflow-hidden border-2 border-brand-orange">
            <img src="https://picsum.photos/seed/sophia/100/100" alt="User profile" className="w-full h-full object-cover" />
          </button>
        </nav>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-4xl md:text-5xl font-bold mb-8 flex items-center gap-3">
          Good afternoon
          <StarIcon className="w-8 h-8 text-brand-orange" />
        </h1>
        
        <div className="w-full max-w-2xl bg-brand-dark-gray/80 rounded-full flex items-center px-6 py-4 shadow-lg mb-6 backdrop-blur-sm border border-white/10">
          <ClockIcon className="w-6 h-6 text-gray-400" />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleTextSearch}
            placeholder="Find amala in Ikeja, Lagos..."
            className="flex-grow bg-transparent text-lg text-white placeholder-gray-400 focus:outline-none mx-4"
          />
          <MicrophoneIcon className="w-6 h-6 text-gray-400 cursor-pointer hover:text-white transition-colors" />
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <button onClick={handleFindNearMe} disabled={isLoading} className="bg-brand-dark-gray text-white/90 font-medium px-6 py-3 rounded-full flex items-center gap-3 hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Finding...
              </>
            ) : (
              <>
                <PaperAirplaneIcon className="w-5 h-5 -rotate-45" />
                Find spots near me
              </>
            )}
          </button>
          <button className="bg-brand-dark-gray text-white/90 font-medium px-6 py-3 rounded-full flex items-center gap-3 hover:bg-white/20 transition-colors">
            <PencilSquareIcon className="w-5 h-5" />
            Submit a new spot
          </button>
          <button className="bg-brand-dark-gray text-white/90 font-medium px-6 py-3 rounded-full flex items-center gap-3 hover:bg-white/20 transition-colors">
            <CheckBadgeIcon className="w-5 h-5" />
            Verify a spot
          </button>
        </div>
      </main>

      <footer className="py-8">
      </footer>
    </div>
  );
};

export default Dashboard;
