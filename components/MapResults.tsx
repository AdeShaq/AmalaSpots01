import React, { useEffect, useRef, useState } from 'react';
import { AmalaSpot, User } from '../types';
import SpotCard from './SpotCard';
import SpotDetail from './SpotDetail';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';

interface MapResultsProps {
  results: AmalaSpot[];
  isLoading: boolean;
  error: string | null;
  onBack: () => void;
  center: { lat: number; lng: number };
  user: User;
}

const MapResults: React.FC<MapResultsProps> = ({ results, isLoading, error, onBack, center, user }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any | null>(null);
  const [markers, setMarkers] = useState<any[]>([]);
  const infoWindowRef = useRef<any | null>(null);
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const [selectedSpot, setSelectedSpot] = useState<AmalaSpot | null>(null);

  // Filter state
  const [filterOpenNow, setFilterOpenNow] = useState(false);
  
  const [allSpots, setAllSpots] = useState<AmalaSpot[]>(results);

  const filteredResults = allSpots.filter(spot => {
    if (filterOpenNow) {
        return spot.opening_hours?.isOpen ? spot.opening_hours.isOpen() : false;
    }
    return true;
  });

  useEffect(() => {
    setAllSpots(results);
  }, [results]);

  useEffect(() => {
    const initMap = () => {
      if (mapRef.current && window.google) {
        const gMap = new window.google.maps.Map(mapRef.current, {
          center: center,
          zoom: 14,
          disableDefaultUI: true,
          styles: [ /* Dark theme styles */
            { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
            { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
            { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
            { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#d59563' }] },
            { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#d59563' }] },
            { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#263c3f' }] },
            { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#6b9a76' }] },
            { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#38414e' }] },
            { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#212a37' }] },
            { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9ca5b3' }] },
            { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#746855' }] },
            { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#1f2835' }] },
            { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#f3d19c' }] },
            { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#2f3948' }] },
            { featureType: 'transit.station', elementType: 'labels.text.fill', stylers: [{ color: '#d59563' }] },
            { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17263c' }] },
            { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#515c6d' }] },
            { featureType: 'water', elementType: 'labels.text.stroke', stylers: [{ color: '#17263c' }] },
          ],
        });
        setMap(gMap);
        infoWindowRef.current = new window.google.maps.InfoWindow();
      }
    };
    
    if (mapRef.current && !map) {
      initMap();
    }
  }, [mapRef, map, center]);

  useEffect(() => {
    if (!map) return;
    
    markers.forEach(marker => marker.setMap(null));
    const newMarkers: any[] = [];

    map.setCenter(center);
    filteredResults.forEach((spot) => {
        if (spot.geometry?.location) {
            const marker = new window.google.maps.Marker({
                position: spot.geometry.location,
                map: map,
                title: spot.name,
                icon: {
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: spot.place_id === activeSpotId ? 12 : 8,
                    fillColor: '#F97316',
                    fillOpacity: 1,
                    strokeWeight: 2,
                    strokeColor: '#FFFFFF'
                }
            });
            
            marker.addListener('click', () => handleCardClick(spot));
            newMarkers.push(marker);
        }
    });

    setMarkers(newMarkers);
    
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, filteredResults, center, activeSpotId]);

  const handleCardClick = (spot: AmalaSpot) => {
    setSelectedSpot(spot);
    setActiveSpotId(spot.place_id);
    if (map && spot.geometry?.location) {
        map.panTo(spot.geometry.location);
        map.setZoom(15);
        const marker = markers.find(m => m.getTitle() === spot.name);
        if(marker && infoWindowRef.current) {
            infoWindowRef.current.setContent(`<div style="color: #1C1C1C; font-weight: bold;">${spot.name}</div>`);
            infoWindowRef.current.open(map, marker);
        }
    }
  };
  
  const handleBackToList = () => {
    setSelectedSpot(null);
    setActiveSpotId(null);
    if (infoWindowRef.current) {
        infoWindowRef.current.close();
    }
  };
  
  const handleReviewSubmit = (spotId: string, reviewText: string, rating: number) => {
    const updatedSpots = allSpots.map(spot => {
        if (spot.place_id === spotId) {
            const newReview = {
                author: user.name,
                avatarUrl: user.avatarUrl,
                rating,
                comment: reviewText,
                timestamp: new Date().toISOString()
            };
            const reviews = spot.reviews ? [...spot.reviews, newReview] : [newReview];
            return {...spot, reviews};
        }
        return spot;
    });
    setAllSpots(updatedSpots);
    setSelectedSpot(updatedSpots.find(s => s.place_id === spotId) || null);
  };

  return (
    <div className="flex h-screen bg-brand-dark text-white">
      <aside className="w-full md:w-1/3 lg:w-1/4 h-screen flex flex-col">
        <header className="p-4 border-b border-white/10 flex items-center gap-4">
          <button onClick={selectedSpot ? handleBackToList : onBack} className="p-2 rounded-full hover:bg-white/10">
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
           <div className="flex items-center gap-2">
            <AmalaLogoIcon className="w-7 h-7 text-brand-orange" />
            <span className="text-xl font-bold">AmalaSpots</span>
          </div>
        </header>

        {!selectedSpot && (
          <div className="p-4 border-b border-white/10">
             <div className="flex items-center justify-between">
                <label htmlFor="open-now-filter" className="text-gray-300 font-medium">Open Now</label>
                <button
                    onClick={() => setFilterOpenNow(!filterOpenNow)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${filterOpenNow ? 'bg-brand-orange' : 'bg-gray-600'}`}
                    role="switch"
                    aria-checked={filterOpenNow}
                >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${filterOpenNow ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
            </div>
          </div>
        )}

        <div className="flex-grow overflow-y-auto">
          {isLoading && <div className="p-6 text-center"><p>Finding the best spots...</p></div>}
          {error && <div className="p-6 text-center text-red-400">{error}</div>}
          
          {!isLoading && !error && (
            selectedSpot ? (
                <SpotDetail spot={selectedSpot} user={user} onReviewSubmit={handleReviewSubmit}/>
            ) : (
                <ul>
                {filteredResults.map((spot) => (
                    <li key={spot.place_id} id={`spot-${spot.place_id}`}>
                    <SpotCard spot={spot} onClick={handleCardClick} isActive={activeSpotId === spot.place_id} />
                    </li>
                ))}
                </ul>
            )
          )}
        </div>
      </aside>
      <main className="flex-1 h-screen">
        <div ref={mapRef} className="w-full h-full" />
      </main>
    </div>
  );
};

export default MapResults;
