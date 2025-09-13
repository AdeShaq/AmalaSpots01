import React from 'react';
import { AmalaSpot } from '../types';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { StarIcon } from './icons/StarIcon';

interface SpotDetailProps {
  spot: AmalaSpot;
  onBack: () => void;
}

const SpotDetail: React.FC<SpotDetailProps> = ({ spot, onBack }) => {
  return (
    <div className="p-4 md:p-6">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-300 hover:text-white mb-4">
        <ChevronLeftIcon className="w-5 h-5" />
        Back to results
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          {spot.imageUrls && spot.imageUrls.length > 0 ? (
            <img
              src={spot.imageUrls[0]}
              alt={spot.name}
              className="w-full h-64 object-cover rounded-lg mb-4 bg-brand-dark"
            />
          ) : (
            <div className="w-full h-64 bg-brand-dark rounded-lg mb-4 flex items-center justify-center">
              <p className="text-gray-500">No image available</p>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            {spot.imageUrls?.slice(1, 4).map((url, index) => (
              <img key={index} src={url} alt={`${spot.name} extra ${index + 1}`} className="w-full h-24 object-cover rounded-md bg-brand-dark" />
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">{spot.name}</h2>

          {spot.vicinity && <p className="text-gray-400 mb-4">{spot.vicinity}</p>}

          {spot.rating && (
            <div className="flex items-center gap-2 text-yellow-400 mb-4">
              <StarIcon className="w-6 h-6" />
              <span className="text-xl font-bold">{spot.rating}</span>
              <span className="text-gray-400">({spot.user_ratings_total} reviews)</span>
            </div>
          )}

          <p className="text-gray-300 leading-relaxed mb-6">{spot.description}</p>

          {spot.source && (
            <div className="bg-brand-dark p-4 rounded-lg mb-4">
              <p className="text-sm text-purple-300 font-semibold">
                Trending on {spot.source}
              </p>
              {spot.sourceUrl && (
                <a
                  href={spot.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-orange hover:underline text-sm"
                >
                  View original post
                </a>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4">
            <button className="w-full bg-blue-500/20 text-blue-300 font-semibold px-6 py-3 rounded-xl hover:bg-blue-500/30 transition-colors">
              Contact Place
            </button>
            <button className="w-full bg-green-500/20 text-green-300 font-semibold px-6 py-3 rounded-xl hover:bg-green-500/30 transition-colors">
              Verify Spot
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpotDetail;
