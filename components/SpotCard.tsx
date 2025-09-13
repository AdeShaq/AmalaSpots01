import React from 'react';
import { AmalaSpot } from '../types';
import { StarIcon } from './icons/StarIcon';

interface SpotCardProps {
  spot: AmalaSpot;
  onClick: (spot: AmalaSpot) => void;
  isActive: boolean;
}

const SpotCard: React.FC<SpotCardProps> = ({ spot, onClick, isActive }) => {
  const photoUrl = spot.photos?.[0]?.getUrl() || `https://picsum.photos/seed/${spot.place_id}/200/200`;
  const isOpen = spot.opening_hours?.isOpen ? (spot.opening_hours.isOpen() ? 'Open' : 'Closed') : 'Hours unavailable';

  return (
    <div 
        onClick={() => onClick(spot)}
        className={`flex items-center gap-4 p-4 cursor-pointer border-b border-white/10 ${isActive ? 'bg-brand-orange/20' : 'hover:bg-white/5'}`}
    >
      <img src={photoUrl} alt={spot.name} className="w-24 h-24 rounded-lg object-cover flex-shrink-0" />
      <div className="flex-grow overflow-hidden">
        <h3 className="font-bold text-lg truncate text-white">{spot.name}</h3>
        <div className="flex items-center gap-1 text-sm text-gray-300 mb-1">
          <span>{spot.rating}</span>
          <StarIcon className="w-4 h-4 text-yellow-400" />
          <span>({spot.user_ratings_total})</span>
        </div>
        <p className="text-sm text-gray-400 truncate">{spot.vicinity}</p>
        <p className={`text-sm font-medium ${isOpen === 'Open' ? 'text-green-400' : 'text-red-400'}`}>{isOpen}</p>
      </div>
    </div>
  );
};

export default SpotCard;
