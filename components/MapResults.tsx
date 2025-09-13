
import React, { useEffect, useRef, useState } from 'react';
import { AmalaSpot } from '../types';
import SpotCard from './SpotCard';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { AmalaLogoIcon } from './icons/AmalaLogoIcon';

interface MapResultsProps {
  results: AmalaSpot[];
  isLoading: boolean;
  error: string | null;
  onBack: () => void;
  center: { lat: number; lng: number };
}

const MapResults: React.FC<MapResultsProps> = ({ results, isLoading, error, onBack, center }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any | null>(null);
  const [markers, setMarkers] = useState<any[]>([]);
  const infoWindowRef = useRef<any | null>(null);
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);

  useEffect(() => {
    const initMap = () => {
      if (mapRef.current && window.google) {
        const gMap = new window.google.maps.Map(mapRef.current, {
          center: center,
          zoom: 14,
          disableDefaultUI: true,
          styles: [
            { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
            { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
            { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
            {
              featureType: 'administrative.locality',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#d59563' }],
            },
            {
              featureType: 'poi',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#d59563' }],
            },
            {
              featureType: 'poi.park',
              elementType: 'geometry',
              stylers: [{ color: '#263c3f' }],
            },
            {
              featureType: 'poi.park',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#6b9a76' }],
            },
            {
              featureType: 'road',
              elementType: 'geometry',
              stylers: [{ color: '#38414e' }],
            },
            {
              featureType: 'road',
              elementType: 'geometry.stroke',
              stylers: [{ color: '#212a37' }],
            },
            {
              featureType: 'road',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#9ca5b3' }],
            },
            {
              featureType: 'road.highway',
              elementType: 'geometry',
              stylers: [{ color: '#746855' }],
            },
            {
              featureType: 'road.highway',
              elementType: 'geometry.stroke',
              stylers: [{ color: '#1f2835' }],
            },
            {
              featureType: 'road.highway',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#f3d19c' }],
            },
            {
              featureType: 'transit',
              elementType: 'geometry',
              stylers: [{ color: '#2f3948' }],
            },
            {
              featureType: 'transit.station',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#d59563' }],
            },
            {
              featureType: 'water',
              elementType: 'geometry',
              stylers: [{ color: '#17263c' }],
            },
            {
              featureType: 'water',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#515c6d' }],
            },
            {
              featureType: 'water',
              elementType: 'labels.text.stroke',
              stylers: [{ color: '#17263c' }],
            },
          ],
        });
        setMap(gMap);
        infoWindowRef.current = new window.google.maps.InfoWindow();
      }
    };
    
    if (mapRef.current && !map) {
      if (window.google) {
        initMap();
      } else {
        const interval = setInterval(() => {
          if (window.google) {
            clearInterval(interval);
            initMap();
          }
        }, 100);
        return () => clearInterval(interval);
      }
    }
  }, [mapRef, map, center]);

  useEffect(() => {
    if (!map) return;
    
    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    const newMarkers: any[] = [];

    map.setCenter(center);
    results.forEach((spot) => {
        if (spot.geometry?.location) {
            const marker = new window.google.maps.Marker({
                position: spot.geometry.location,
                map: map,
                title: spot.name,
                icon: {
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: 8,
                    fillColor: '#F97316',
                    fillOpacity: 1,
                    strokeWeight: 2,
                    strokeColor: '#FFFFFF'
                }
            });
            
            marker.addListener('click', () => {
                if (infoWindowRef.current) {
                    infoWindowRef.current.setContent(`
                      <div style="color: #1C1C1C;">
                        <h3 style="font-weight: bold;">${spot.name}</h3>
                        <p>${spot.vicinity}</p>
                      </div>
                    `);
                    infoWindowRef.current.open(map, marker);
                }
                setActiveSpotId(spot.place_id);
                const listEl = document.getElementById(`spot-${spot.place_id}`);
                listEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });

            newMarkers.push(marker);
        }
    });

    setMarkers(newMarkers);
    
  }, [map, results, center]);

  const handleCardClick = (spot: AmalaSpot) => {
    if (map && spot.geometry?.location) {
        map.panTo(spot.geometry.location);
        map.setZoom(15);
        const marker = markers.find(m => m.getTitle() === spot.name);
        if(marker && infoWindowRef.current) {
            infoWindowRef.current.setContent(`
              <div style="color: #1C1C1C;">
                <h3 style="font-weight: bold;">${spot.name}</h3>
                <p>${spot.vicinity}</p>
              </div>
            `);
            infoWindowRef.current.open(map, marker);
        }
        setActiveSpotId(spot.place_id);
    }
  };


  return (
    <div className="flex h-screen bg-brand-dark text-white">
      <aside className="w-full md:w-1/3 lg:w-1/4 h-screen flex flex-col">
        <header className="p-4 border-b border-white/10 flex items-center gap-4">
          <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10">
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
           <div className="flex items-center gap-2">
            <AmalaLogoIcon className="w-7 h-7 text-brand-orange" />
            <span className="text-xl font-bold">AmalaSpots</span>
          </div>
        </header>
        <div className="flex-grow overflow-y-auto">
          {isLoading && (
            <div className="p-6 text-center">
              <p>Finding the best spots...</p>
            </div>
          )}
          {error && <div className="p-6 text-center text-red-400">{error}</div>}
          {!isLoading && !error && (
            <ul>
              {results.map((spot) => (
                <li key={spot.place_id} id={`spot-${spot.place_id}`}>
                  <SpotCard spot={spot} onClick={handleCardClick} isActive={activeSpotId === spot.place_id} />
                </li>
              ))}
            </ul>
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
