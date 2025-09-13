import React, { useState, useEffect } from 'react';
import { AmalaSpot } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { StarIcon } from './icons/StarIcon';
import { MapPinIcon } from './icons/MapPinIcon';
import { PhoneIcon } from './icons/PhoneIcon';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { ExternalLinkIcon } from './icons/ExternalLinkIcon';

interface SpotDetailModalProps {
  spot: AmalaSpot | null;
  onClose: () => void;
}

const SpotDetailModal: React.FC<SpotDetailModalProps> = ({ spot, onClose }) => {
  const [details, setDetails] = useState<Partial<AmalaSpot>>({});
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);

  useEffect(() => {
    if (!spot) {
      setDetails({});
      return;
    }

    setDetails({}); // Reset details when spot changes
    
    const isFromGoogle = !!spot.geometry;
    const needsDetailsFetch = isFromGoogle && !spot.formatted_phone_number;

    if (needsDetailsFetch) {
      if (!window.google) return;
      const mapDiv = document.createElement('div');
      const placesService = new window.google.maps.places.PlacesService(mapDiv);
      
      setIsFetchingDetails(true);
      placesService.getDetails({
        placeId: spot.place_id,
        fields: ['formatted_phone_number'] // Only fetch what's needed
      }, (place: AmalaSpot | null, status: string) => {
        setIsFetchingDetails(false);
        if (status === 'OK' && place) {
          setDetails({ formatted_phone_number: place.formatted_phone_number });
        }
      });
    }
  }, [spot]);

  if (!spot) return null;

  const detailedSpot = { ...spot, ...details };
  const phoneNumber = detailedSpot.formatted_phone_number;
  const isFromGoogle = !!spot.geometry;
  
  const imageUrl = isFromGoogle 
    ? spot.photos?.[0]?.getUrl() || `https://picsum.photos/seed/${spot.place_id}/800/600`
    : spot.imageUrls?.[0] || `https://picsum.photos/seed/${spot.place_id}/800/600`;

  const handleDirectionsClick = () => {
    let url;
    if (spot.geometry?.location) {
      const destination = encodeURIComponent(`${spot.name}, ${spot.vicinity}`);
      url = `https://www.google.com/maps/dir/?api=1&destination=${destination}&destination_place_id=${spot.place_id}`;
    } else {
      url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.name + ', ' + (spot.vicinity || ''))}`;
    }
    window.location.href = url;
  };

  const handleCallClick = () => {
    if (!phoneNumber) return;
    window.location.href = `tel:${phoneNumber.replace(/\s/g, '')}`;
  };

  const handleWhatsAppClick = () => {
    if (!phoneNumber) return;
    const cleanedNumber = phoneNumber.replace(/[^\d+]/g, '');
    window.open(`https://wa.me/${cleanedNumber}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="bg-brand-dark-gray border border-white/10 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col transform transition-all animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="relative">
          <img src={imageUrl} alt={spot.name} className="w-full h-48 object-cover rounded-t-2xl bg-brand-dark" width="512" height="192" decoding="async" />
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors" 
            aria-label="Close modal"
          >
             <CloseIcon className="w-6 h-6" />
          </button>
        </header>
        
        <div className="p-6 flex-grow overflow-y-auto">
          {isFromGoogle ? (
              <span className="bg-green-500/20 text-green-300 text-xs font-semibold px-2 py-1 rounded-full self-start mb-2">From Google Maps</span>
          ) : (
              <span className="bg-teal-500/20 text-teal-300 text-xs font-semibold px-2 py-1 rounded-full self-start mb-2">From the Web</span>
          )}

          <h2 className="text-2xl font-bold text-white mt-2 mb-2">{spot.name}</h2>
          
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
            <MapPinIcon className="w-4 h-4" />
            <span>{spot.vicinity || 'Address not available'}</span>
          </div>

          {isFromGoogle && spot.rating > 0 && (
            <div className="flex items-center gap-4 text-sm mb-4">
              <div className="flex items-center gap-1">
                <StarIcon className="w-5 h-5 text-yellow-400" />
                <span className="font-bold text-white">{spot.rating}</span>
                <span className="text-gray-400">({spot.user_ratings_total} reviews)</span>
              </div>
              {spot.opening_hours && (
                <span className={`font-semibold ${spot.opening_hours.isOpen() ? 'text-green-400' : 'text-red-400'}`}>
                    {spot.opening_hours.isOpen() ? 'Open Now' : 'Closed'}
                </span>
              )}
            </div>
          )}

          {spot.description && <p className="text-gray-300 mb-6">{spot.description}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <button onClick={handleDirectionsClick} className="flex flex-col items-center justify-center p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
              <ExternalLinkIcon className="w-6 h-6 text-brand-orange mb-1" />
              <span className="text-sm font-medium text-white">Get Directions</span>
            </button>
            <button 
              onClick={handleCallClick}
              disabled={!phoneNumber || isFetchingDetails}
              className="flex flex-col items-center justify-center p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PhoneIcon className="w-6 h-6 text-brand-orange mb-1" />
              <span className="text-sm font-medium text-white">{isFetchingDetails ? '...' : 'Call'}</span>
            </button>
             <button
              onClick={handleWhatsAppClick}
              disabled={!phoneNumber || isFetchingDetails}
              className="flex flex-col items-center justify-center p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <WhatsAppIcon className="w-6 h-6 text-brand-orange mb-1" />
              <span className="text-sm font-medium text-white">{isFetchingDetails ? '...' : 'WhatsApp'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpotDetailModal;