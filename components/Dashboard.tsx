import React, { useState, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';
import { AmalaSpot, User, GroundingChunk } from '../types';
import AISuggestionsPage from './AISuggestionsPage';
import SignUpPromptModal from './SignUpPromptModal';
import OnboardingTour from './OnboardingTour';
import { PaperAirplaneIcon } from './icons/PaperAirplaneIcon';
import { PencilSquareIcon } from './icons/PencilSquareIcon';
import { CheckBadgeIcon } from './icons/CheckBadgeIcon';


interface DashboardProps {
  onLogout: () => void;
  user: User;
  onStartSignUp: () => void; // New prop to handle navigation
}

type ViewState = 'dashboard' | 'ai_suggestions';

const Dashboard: React.FC<DashboardProps> = ({ onLogout, user, onStartSignUp }) => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [showTour, setShowTour] = useState(false);
  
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
    // Show tour on first visit to dashboard
    const tourShown = localStorage.getItem('amalaSpotsDashboardTourShown');
    if (!tourShown) {
      setShowTour(true);
    }
  }, []);

  useEffect(() => {
    // If the tour is not active AND the user is not verified, show the sign up prompt.
    // This prevents the modal from appearing during the tour.
    // A short delay makes the transition smoother after the tour closes.
    if (!showTour && !user.isVerified) {
        const timer = setTimeout(() => {
            // Re-check if the tour is still not showing, in case of race conditions
            if (!localStorage.getItem('amalaSpotsDashboardTourShown')) return;
            setIsSignUpModalOpen(true);
        }, 1000); // Show after 1 second
        return () => clearTimeout(timer);
    }
  }, [user.isVerified, showTour]);
  
  const handleTourComplete = () => {
    setShowTour(false);
    localStorage.setItem('amalaSpotsDashboardTourShown', 'true');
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
            // Limit to 4 results to prioritize AI suggestions
            setGooglePlacesSpots(results.slice(0, 4) as AmalaSpot[]);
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
            throw new Error("Configuration Error: The Gemini API key is missing. To enable AI-powered search, please add your Gemini API key as an environment variable named 'API_KEY' in your hosting provider's settings (e.g., Vercel) and redeploy the application.");
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Based on a real-time web search, find popular and trending Amala spots related to the query: "${query}". Focus on recent mentions from social media (like Instagram, X, and TikTok), food blogs, and news articles.
        Return your findings as a JSON array of objects. Each object should represent an Amala spot and have the following properties:
        - "place_id": a unique string identifier for the spot (can be generated, e.g., based on the name).
        - "name": The name of the spot.
        - "vicinity": The full and accurate street address for the spot. This is a mandatory field and must not be "address not available" or a vague location.
        - "formatted_phone_number": The publicly listed phone number for the spot, if available. If not found, this should be an empty string or null.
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
  
  const handleBackToDashboard = () => {
    setView('dashboard');
    setSearchTerm('');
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
    <>
      {showTour && <OnboardingTour onComplete={handleTourComplete} />}
      <div className="bg-brand-dark text-white min-h-screen flex flex-col">
        <header className="container mx-auto px-6 py-4 flex justify-between items-center flex-shrink-0">
          <div className="flex items-center gap-2">
            <AmalaLogoIcon className="w-8 h-8 text-brand-orange" />
            <span className="text-2xl font-bold">AmalaSpots</span>
          </div>
          <div className="flex items-center gap-4">
            {user.isVerified ? (
              <button
                disabled
                className="bg-green-500/20 text-green-300 font-semibold px-4 py-2 rounded-lg text-sm cursor-not-allowed flex items-center gap-2"
              >
                <CheckBadgeIcon className="w-5 h-5" />
                Verified Scout
              </button>
            ) : (
              <button
                id="tour-become-scout-btn"
                onClick={handleBecomeScout}
                className="bg-brand-orange/20 text-brand-orange font-semibold px-4 py-2 rounded-lg text-sm hover:bg-brand-orange/30 transition-colors"
              >
                Become a Scout
              </button>
            )}
            <button
              onClick={onLogout}
              className="bg-white/10 text-gray-300 font-semibold px-4 py-2 rounded-lg text-sm hover:bg-white/20 transition-colors"
            >
              {user.isVerified ? 'Logout' : 'Exit'}
            </button>
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-10 h-10 rounded-full border-2 border-brand-orange"
              width="40"
              height="40"
              loading="eager"
              fetchpriority="high"
              decoding="async"
            />
          </div>
        </header>
        
        <main className="flex-grow flex flex-col items-center justify-center container mx-auto px-6 text-center">
          <div className="w-full max-w-2xl">
            <h1 id="tour-dashboard-headline" className="text-4xl md:text-6xl font-extrabold mb-4">
              Discover Your Next <span className="text-brand-orange">Amala</span> Spot
            </h1>
            <p className="text-lg text-gray-400 mb-8">
              Search for verified spots or find what's trending right now.
            </p>
            
            <form onSubmit={handleSearchSubmit} className="relative w-full mb-4">
              <input 
                id="tour-search-bar"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by area, e.g., 'Ikeja' or 'Surulere'"
                className="w-full bg-brand-dark-gray border border-white/20 rounded-full py-4 pl-6 pr-16 text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-orange focus:outline-none text-lg"
              />
              <button type="submit" aria-label="Search" className="absolute right-3 top-1/2 -translate-y-1/2 bg-brand-orange p-3 rounded-full hover:bg-orange-600 transition-colors">
                <PaperAirplaneIcon className="w-6 h-6 text-white" />
              </button>
            </form>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
              <a
                  id="tour-near-me-btn"
                  href="https://amala-spot-map.vercel.app/"
                  className="flex items-center justify-center gap-2 bg-white/10 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/20 transition-colors shadow-lg text-lg w-full sm:w-auto"
              >
                <PaperAirplaneIcon className="w-6 h-6" />
                Find spots near me
              </a>
              <a
                  id="tour-submit-spot-btn"
                  href="https://amala-spot-map.vercel.app/register"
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
    </>
  );
};

export default Dashboard;