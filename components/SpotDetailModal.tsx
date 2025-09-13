import React from 'react';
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
  if (!spot) return null;

  const isFromGoogle = !!spot.geometry;
  const imageUrl = isFromGoogle 
    // FIX: Removed arguments from getUrl to match the type definition.
    ? spot.photos?.[0]?.getUrl() || `https://picsum.photos/seed/${spot.place_id}/800/600`
    : spot.imageUrls?.[0] || `https://picsum.photos/seed/${spot.place_id}/800/600`;

  const handleMapClick = () => {
    let url;
    if (spot.geometry?.location) {
      const lat = spot.geometry.location.lat();
      const lng = spot.geometry.location.lng();
      url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${spot.place_id}`;
    } else {
      url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.name + ', ' + (spot.vicinity || ''))}`;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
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
          <img src={imageUrl} alt={spot.name} className="w-full h-48 object-cover rounded-t-2xl bg-brand-dark" />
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
            <button onClick={handleMapClick} className="flex flex-col items-center justify-center p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
              <ExternalLinkIcon className="w-6 h-6 text-brand-orange mb-1" />
              <span className="text-sm font-medium text-white">View on Map</span>
            </button>
            <button className="flex flex-col items-center justify-center p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-not-allowed opacity-50">
              <PhoneIcon className="w-6 h-6 text-brand-orange mb-1" />
              <span className="text-sm font-medium text-white">Call</span>
            </button>
             <button className="flex flex-col items-center justify-center p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-not-allowed opacity-50">
              <WhatsAppIcon className="w-6 h-6 text-brand-orange mb-1" />
              <span className="text-sm font-medium text-white">WhatsApp</span>
            </button>
          </div>
          <p className="text-xs text-gray-500 text-center mt-3">*Contact features are for demonstration purposes.</p>
        </div>
      </div>
    </div>
  );
};

export default SpotDetailModal;