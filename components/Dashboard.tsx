import React, { useState } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';
import { StarIcon } from './icons/StarIcon';
import { ClockIcon } from './icons/ClockIcon';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { PaperAirplaneIcon } from './icons/PaperAirplaneIcon';
import { PencilSquareIcon } from './icons/PencilSquareIcon';
import { CheckBadgeIcon } from './icons/CheckBadgeIcon';
import { AmalaSpot, User, GroundingChunk } from '../types';
import MapResults from './MapResults';
import SubmitSpotModal from './SubmitSpotModal';
import AgenticIntakeModal from './AgenticIntakeModal';
import AISuggestionsPage from './AISuggestionsPage';
import SignUpPromptModal from './SignUpPromptModal';
import { TrendingUpIcon } from './icons/TrendingUpIcon';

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
  const [lastSearchQuery, setLastSearchQuery] = useState<any>(null);

  // Modals state
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isAgentModalOpen, setIsAgentModalOpen] = useState(false);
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
      } else if (status === 'ZERO_RESULTS') {
        setError('No registered Amala spots found on the map. Try a different search.');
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
            // This is not an error, just no results found.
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
        const prompt = `Based on a real-time web search, find popular and trending Amala spots related to the query: "${query}". Focus on recent mentions from social media (Instagram, TikTok, Twitter) and food blogs. Format your answer as a simple list. For each spot, use "## " for the name, followed by a brief description on the next line. Do not include images or URLs in your response. For example:\n\n## Mama Ope's Place\nA very popular spot in Ikeja known for its authentic taste.\n\n## Iya Eba Restaurant\nTrending on TikTok for their massive portions.`;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            },
        });
        
        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        setGeminiSources(sources || null);

        const responseText = response.text;
        
        // Parse the text response instead of JSON
        const spotsFromAI: AmalaSpot[] = responseText
            .split('## ')
            .filter(text => text.trim() !== '')
            .map((textBlock, index) => {
                const lines = textBlock.trim().split('\n');
                const name = lines[0].trim();
                const description = lines.slice(1).join(' ').trim();
                
                return {
                    place_id: `gemini-${index}-${Date.now()}`,
                    name: name,
                    description: description || "No description provided by AI.",
                    vicinity: 'Sourced by AI from the web',
                    rating: 0,
                    user_ratings_total: 0,
                };
            });

        if (spotsFromAI.length === 0) {
          setGeminiError("The AI couldn't find any trending spots from its web search. Check the map results below!");
        }

        setGeminiSpots(spotsFromAI);

    } catch (err) {
        console.error("Gemini API error:", err);
        setGeminiError("Sorry, our AI assistant couldn't fetch results. The web is a big place!");
    } finally {
        setIsGeminiLoading(false);
    }
  };


  const handleSearchTrigger = (searchQuery: any, textualQuery: string) => {
    setLastSearchQuery(searchQuery);
    // Call both APIs simultaneously
    callGeminiApi(textualQuery);
    fetchGooglePlacesForSuggestions(searchQuery);
    setView('ai_suggestions');
  };
  
  const handleTextSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchTerm.trim() !== '') {
        const query = searchTerm.trim();
        const searchQuery = {
            query: query + ' amala',
        };
        handleSearchTrigger(searchQuery, query);
    }
  };

  const handleTrendingSearch = () => {
    const query = "trending amala spots right now";
    const searchQuery = { query }; // Use a text search for trending
    setSearchTerm("Trending Now");
    handleSearchTrigger(searchQuery, query);
  };

  const handleFindNearMe = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    
    if (!window.google) {
      setError("Map services are not available right now. Please try again later.");
      return;
    }
  
    setIsLoading(true);
    setError(null);
  
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const userLocation = new window.google.maps.LatLng(latitude, longitude);
  
        setMapCenter({ lat: latitude, lng: longitude });

        const searchQuery = {
          location: userLocation,
          radius: 5000, // 5km radius
          keyword: 'amala',
        };
        
        const textualQuery = "trending amala spots near me";
        setSearchTerm("Near Me");
        handleSearchTrigger(searchQuery, textualQuery);
        setIsLoading(false);
      },
      (err) => {
        setIsLoading(false);
        let errorMessage = "Could not get your location. ";
        switch (err.code) {
            case err.PERMISSION_DENIED:
                errorMessage += "Please allow location access in your browser settings.";
                break;
            case err.POSITION_UNAVAILABLE:
                errorMessage += "Location information is unavailable.";
                break;
            case err.TIMEOUT:
                errorMessage += "The request to get user location timed out.";
                break;
            default:
                errorMessage += "An unknown error occurred.";
                break;
        }
        setError(errorMessage);
        alert(errorMessage); // Also show an alert for immediate feedback
      }
    );
  };


  const handleViewRegisteredSpots = () => {
    setView('map_results');
    // We re-run the search for the map view to ensure data is fresh.
    performSearch(lastSearchQuery);
  };
  
  const handleAddNewSpot = (newSpotData: Omit<AmalaSpot, 'place_id' | 'rating' | 'user_ratings_total'>) => {
    const newSpot: AmalaSpot = {
      ...newSpotData,
      place_id: `custom-${new Date().getTime()}`,
      rating: 4.5, // Give new spots a good default rating
      user_ratings_total: 1,
      isVerified: false,
      verificationCount: 1,
      submittedBy: user.name,
       reviews: [{
        author: 'System',
        avatarUrl: 'https://picsum.photos/seed/system/100/100',
        rating: 5,
        comment: `${newSpotData.submittedBy || 'A user'} submitted this new spot!`,
        timestamp: new Date().toISOString()
      }]
    };
    setSearchResults(prevResults => [newSpot, ...prevResults]);
    setView('map_results');
  };

  const handleSubmitSpotClick = () => {
    if (user.isVerified) {
      setIsSubmitModalOpen(true);
    } else {
      setIsSignUpModalOpen(true);
    }
  };
  
  const handleAgentClick = () => {
    if (user.isVerified) {
      setIsAgentModalOpen(true);
    } else {
      setIsSignUpModalOpen(true);
    }
  };
  
  const handleVerifySpotClick = () => {
    if (user.isVerified) {
      window.open('https://amala-spot-map.vercel.app/', '_blank', 'noopener,noreferrer');
    } else {
      setIsSignUpModalOpen(true);
    }
  };

  if (view === 'ai_suggestions') {
    return <AISuggestionsPage
            geminiSpots={geminiSpots}
            isGeminiLoading={isGeminiLoading}
            geminiError={geminiError}
            googlePlacesSpots={googlePlacesSpots}
            isGooglePlacesLoading={isGooglePlacesLoading}
            googlePlacesError={googlePlacesError}
            sources={geminiSources}
            onViewRegisteredSpots={handleViewRegisteredSpots}
            onBack={() => setView('dashboard')}
            searchTerm={searchTerm || 'your area'}
           />;
  }


  if (view === 'map_results') {
    return <MapResults 
              user={user}
              results={searchResults}
              isLoading={isLoading}
              error={error}
              onBack={() => setView('ai_suggestions')}
              center={mapCenter}
            />;
  }

  return (
    <div className="bg-brand-dark text-white min-h-screen flex flex-col">
       <SignUpPromptModal
        isOpen={isSignUpModalOpen}
        onClose={() => setIsSignUpModalOpen(false)}
        onConfirm={() => {
            onStartSignUp(); // Navigate to the sign up page
            setIsSignUpModalOpen(false);
        }}
       />
       <SubmitSpotModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onSubmit={handleAddNewSpot}
        user={user}
       />
       <AgenticIntakeModal
        isOpen={isAgentModalOpen}
        onClose={() => setIsAgentModalOpen(false)}
        onSubmit={handleAddNewSpot}
        user={user}
       />
      <header className="container mx-auto px-6 py-8">
        <nav className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <AmalaLogoIcon className="w-8 h-8 text-brand-orange" />
            <span className="text-2xl font-bold">AmalaSpots</span>
          </div>
          <button onClick={onLogout} className="w-12 h-12 rounded-full overflow-hidden border-2 border-brand-orange">
            <img src={user.avatarUrl} alt="User profile" className="w-full h-full object-cover" />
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
          <button onClick={handleAgentClick} aria-label="Use AI Agent">
            <MicrophoneIcon className="w-6 h-6 text-gray-400 cursor-pointer hover:text-white transition-colors" />
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <button onClick={handleFindNearMe} className="bg-brand-dark-gray text-white/90 font-medium px-6 py-3 rounded-full flex items-center gap-3 hover:bg-white/20 transition-colors">
            <PaperAirplaneIcon className="w-5 h-5 -rotate-45" />
            Find spots near me
          </button>
           <button onClick={handleTrendingSearch} className="bg-brand-dark-gray text-white/90 font-medium px-6 py-3 rounded-full flex items-center gap-3 hover:bg-white/20 transition-colors">
            <TrendingUpIcon className="w-5 h-5" />
            Trending Now
          </button>
          <button onClick={handleSubmitSpotClick} className="bg-brand-dark-gray text-white/90 font-medium px-6 py-3 rounded-full flex items-center gap-3 hover:bg-white/20 transition-colors">
            <PencilSquareIcon className="w-5 h-5" />
            Submit a new spot
          </button>
          <button onClick={handleVerifySpotClick} className="bg-brand-dark-gray text-white/90 font-medium px-6 py-3 rounded-full flex items-center gap-3 hover:bg-white/20 transition-colors">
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