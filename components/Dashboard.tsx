import React, { useState, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';
import { AmalaSpot, User, GroundingChunk } from '../types';
import MapResults from './MapResults';
import AISuggestionsPage from './AISuggestionsPage';
import SignUpPromptModal from './SignUpPromptModal';
import { TrendingUpIcon } from './icons/TrendingUpIcon';
import { MapPinIcon } from './icons/MapPinIcon';
import { PencilSquareIcon } from './icons/PencilSquareIcon';


interface DashboardProps {
  onLogout: () => void;
  user: User;
  onStartSignUp: () => void; // New prop to handle navigation
}

type ViewState = 'dashboard' | 'ai_suggestions' | 'map_results';

const Dashboard: React.FC<DashboardProps> = ({ onLogout, user, onStartSignUp }) => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<AmalaSpot[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 6.5244, lng: 3.3792 }); // Default to Lagos
  
  // Modals state
  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState(false);
  
  // States for Gemini Search
  const [isGeminiLoading, setIsGeminiLoading] = useState(false);
  const [geminiSpots, setGeminiSpots] = useState<AmalaSpot[]>([]);
  const [geminiSources, setGeminiSources] = useState<GroundingChunk[] | null>(null);
  const [geminiError, setGeminiError] = useState<string | null>(null);

  // States for Google Places Search on suggestions page
  const [googlePlacesSpots, setGooglePlacesSpots] = useState<AmalaSpot[]>([]);
  const [isGooglePlacesLoading, setIsGooglePlacesLoading] = useState(false);
  const [googlePlacesError, setGooglePlacesError] = useState<string | null>(null);

  useEffect(() => {
    // If the user is not verified, show them the prompt to sign up after a short delay.
    if (!user.isVerified) {
        const timer = setTimeout(() => {
            setIsSignUpModalOpen(true);
        }, 2000); // Show after 2 seconds
        return () => clearTimeout(timer);
    }
  }, [user.isVerified]);


  const performSearch = (request: any) => {
    if (!window.google) {
      setError("Map services are not available right now. Please try again later.");
      setIsLoading(false);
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
        setView('map_results');
      } else if (status === 'ZERO_RESULTS') {
        setError('No registered Amala spots found on the map for this search.');
        setSearchResults([]);
      } else {
        setError('Failed to fetch map data. Please try again later.');
        console.error('PlacesService failed with status:', status);
      }
    };

    if (request.query) {
        placesService.textSearch(request, callback);
    } else {
        placesService.nearbySearch(request, callback);
    }
  };
  
  const fetchGooglePlacesForSuggestions = (request: any) => {
    if (!window.google) {
      setGooglePlacesError("Map services are not available.");
      return;
    }
    const mapDiv = document.createElement('div');
    const placesService = new window.google.maps.places.PlacesService(mapDiv);

    setIsGooglePlacesLoading(true);
    setGooglePlacesError(null);
    setGooglePlacesSpots([]);

    const callback = (results: AmalaSpot[] | null, status: string) => {
        setIsGooglePlacesLoading(false);
        if (status === 'OK' && results) {
            setGooglePlacesSpots(results as AmalaSpot[]);
        } else if (status === 'ZERO_RESULTS') {
            setGooglePlacesSpots([]);
        } else {
            console.error('Places Suggestion failed with status:', status);
            setGooglePlacesError('Could not fetch real-time data from Google Maps.');
        }
    };
     if (request.query) {
        placesService.textSearch(request, callback);
    } else {
        placesService.nearbySearch(request, callback);
    }
  };

  const callGeminiApi = async (query: string) => {
    setIsGeminiLoading(true);
    setGeminiSpots([]);
    setGeminiSources(null);
    setGeminiError(null);

    try {
        if (!process.env.API_KEY) {
            throw new Error("API key not found.");
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Based on a real-time web search, find popular and trending Amala spots related to the query: "${query}". Focus on recent mentions from social media (like Instagram, X, and TikTok), food blogs, and news articles.
        Return your findings as a JSON array of objects. Each object should represent an Amala spot and have the following properties:
        - "place_id": a unique string identifier for the spot (can be generated, e.g., based on the name).
        - "name": The name of the spot.
        - "description": A brief, engaging description (2-3 sentences) of why it's popular or trending.
        
        ONLY return the JSON array. Do not include any other text, greetings, or explanations. The output must be valid JSON.`;
        
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            },
        });

        if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
            setGeminiSources(response.candidates[0].groundingMetadata.groundingChunks as GroundingChunk[]);
        }
        
        try {
            let jsonString = response.text;
            jsonString = jsonString.replace(/^```json\s*/, '').replace(/```$/, '');
            const parsedSpots = JSON.parse(jsonString);
            setGeminiSpots(parsedSpots);
        } catch (parseError) {
            console.error("Failed to parse Gemini response:", parseError, "Raw response:", response.text);
            setGeminiError("The AI found some trending spots, but I had trouble understanding the format.");
        }

    } catch (e: any) {
        console.error(e);
        setGeminiError(e.message || "An error occurred while searching for trending spots.");
    } finally {
        setIsGeminiLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    callGeminiApi(searchTerm);
    fetchGooglePlacesForSuggestions({ query: `amala ${searchTerm}` });
    setView('ai_suggestions');
  };
  
  const handleFindNearby = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const location = new window.google.maps.LatLng(latitude, longitude);
        setMapCenter({ lat: latitude, lng: longitude });
        const request = {
            location: location,
            radius: '5000', // 5km
            keyword: 'amala'
        };
        performSearch(request);
      },
      () => {
        setError('Unable to retrieve your location.');
        setIsLoading(false);
      }
    );
  };
  
  const handleBackToDashboard = () => {
    setView('dashboard');
    setSearchTerm('');
    setError(null);
    setGeminiError(null);
    setGooglePlacesError(null);
  };

  const handleBecomeScout = () => {
    if (user.isVerified) {
      // User is already a scout, maybe show a notification in a real app
      return;
    }
    onStartSignUp();
  };

  if (view === 'map_results') {
    return (
      <MapResults
        results={searchResults}
        isLoading={isLoading}
        error={error}
        onBack={handleBackToDashboard}
        center={mapCenter}
        user={user}
      />
    );
  }
  
  if (view === 'ai_suggestions') {
    return (
        <AISuggestionsPage 
            geminiSpots={geminiSpots}
            isGeminiLoading={isGeminiLoading}
            geminiError={geminiError}
            googlePlacesSpots={googlePlacesSpots}
            isGooglePlacesLoading={isGooglePlacesLoading}
            googlePlacesError={googlePlacesError}
            sources={geminiSources}
            onBack={handleBackToDashboard}
            searchTerm={searchTerm}
        />
    );
  }

  return (
    <div className="bg-brand-dark text-white min-h-screen flex flex-col">
      <header className="container mx-auto px-6 py-4 flex justify-between items-center flex-shrink-0">
        <div className="flex items-center gap-2">
          <AmalaLogoIcon className="w-8 h-8 text-brand-orange" />
          <span className="text-2xl font-bold">AmalaSpots</span>
        </div>
        <div className="flex items-center gap-4">
            <button 
                onClick={handleBecomeScout}
                className="bg-brand-orange/20 text-brand-orange font-semibold px-4 py-2 rounded-lg text-sm hover:bg-brand-orange/30 transition-colors"
            >
                Become a Scout
            </button>
            <button onClick={onLogout} className="bg-white/10 text-gray-300 font-semibold px-4 py-2 rounded-lg text-sm hover:bg-white/20 transition-colors">
                Logout
            </button>
            <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full border-2 border-brand-orange" />
        </div>
      </header>
      
      <main className="flex-grow flex flex-col items-center justify-center container mx-auto px-6 text-center">
        <div className="w-full max-w-2xl">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4">
            Discover Your Next <span className="text-brand-orange">Amala</span> Spot
          </h1>
          <p className="text-lg text-gray-400 mb-8">
            Search for verified spots or find what's trending right now.
          </p>
          
          <form onSubmit={handleSearchSubmit} className="relative w-full mb-4">
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by area, e.g., 'Ikeja' or 'Surulere'"
              className="w-full bg-brand-dark-gray border border-white/20 rounded-full py-4 pl-6 pr-16 text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-orange focus:outline-none text-lg"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 bg-brand-orange p-3 rounded-full hover:bg-orange-600 transition-colors">
              <TrendingUpIcon className="w-6 h-6 text-white" />
            </button>
          </form>
          
          {error && <p className="text-red-400 mt-2">{error}</p>}
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
            <button
                onClick={handleFindNearby}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 bg-white/10 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/20 transition-colors shadow-lg text-lg w-full sm:w-auto disabled:opacity-50"
            >
              <MapPinIcon className="w-6 h-6" />
              Find spots near me
            </button>
            <a
                href="https://amala-spot-map.vercel.app/register"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-brand-orange text-white font-semibold px-6 py-3 rounded-xl hover:bg-orange-600 transition-colors shadow-lg text-lg w-full sm:w-auto"
            >
              <PencilSquareIcon className="w-6 h-6" />
              Submit a new spot
            </a>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-gray-500 text-sm">
        <p>© 2025 AmalaSpots. Your guide to the best bowls.</p>
      </footer>

      <SignUpPromptModal 
        isOpen={!user.isVerified && isSignUpModalOpen}
        onClose={() => setIsSignUpModalOpen(false)}
        onConfirm={() => {
            setIsSignUpModalOpen(false);
            onStartSignUp();
        }}
      />
    </div>
  );
};

export default Dashboard;
