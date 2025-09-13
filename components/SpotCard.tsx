import React from 'react';
import { AmalaSpot } from '../types';
import { StarIcon } from './icons/StarIcon';
import { CheckBadgeIcon } from './icons/CheckBadgeIcon';
import { UserGroupIcon } from './icons/UserGroupIcon';

interface SpotCardProps {
  spot: AmalaSpot;
  onClick: (spot: AmalaSpot) => void;
  isActive: boolean;
}

const VERIFICATION_THRESHOLD = 3;

const SpotCard: React.FC<SpotCardProps> = ({ spot, onClick, isActive }) => {
  const photoUrl = spot.photoProofUrl || spot.photos?.[0]?.getUrl() || spot.imageUrls?.[0] || `https://picsum.photos/seed/${spot.place_id}/200/200`;
  const isOpen = spot.opening_hours?.isOpen ? (spot.opening_hours.isOpen() ? 'Open' : 'Closed') : 'Hours unavailable';

  const isCommunityVerified = spot.isVerified || (spot.verificationCount && spot.verificationCount >= VERIFICATION_THRESHOLD);

  return (
    <div 
        onClick={() => onClick(spot)}
        className={`flex items-start gap-4 p-4 cursor-pointer border-b border-white/10 ${isActive ? 'bg-brand-orange/20' : 'hover:bg-white/5'}`}
    >
      <img 
        src={photoUrl} 
        alt={spot.name} 
        className="w-24 h-24 rounded-lg object-cover flex-shrink-0"
        onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${spot.place_id}/200/200`; }}
       />
      <div className="flex-grow overflow-hidden">
        <h3 className="font-bold text-lg truncate text-white mb-1 flex items-center gap-2">
            <span className="truncate">{spot.name}</span>
            {isCommunityVerified && <CheckBadgeIcon className="w-5 h-5 text-green-400 flex-shrink-0"><title>Community Verified</title></CheckBadgeIcon>}
        </h3>
        <div className="flex items-center gap-3 text-sm text-gray-300 mb-2 flex-wrap">
            <div className="flex items-center gap-1">
                <span>{spot.rating}</span>
                <StarIcon className="w-4 h-4 text-yellow-400" />
                <span>({spot.user_ratings_total})</span>
            </div>
             {spot.priceBand && <span className="font-semibold text-gray-200">{spot.priceBand}</span>}
            {!isCommunityVerified && spot.verificationCount !== undefined && (
                <div title={`${spot.verificationCount} users have verified this spot`} className="flex items-center gap-1 text-cyan-400 bg-cyan-900/50 px-2 py-0.5 rounded-full text-xs">
                    <UserGroupIcon className="w-4 h-4" />
                    <span>{spot.verificationCount}/{VERIFICATION_THRESHOLD}</span>
                </div>
            )}
        </div>
        <p className="text-sm text-gray-400 truncate">{spot.vicinity}</p>
        <p className={`text-sm font-medium ${isOpen === 'Open' ? 'text-green-400' : 'text-red-400'}`}>{isOpen}</p>
      </div>
    </div>
  );
};

export default SpotCard;
