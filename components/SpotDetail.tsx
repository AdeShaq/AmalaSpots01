import React from 'react';
import { AmalaSpot } from '../types';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { StarIcon } from './icons/StarIcon';
import { MapPinIcon } from './icons/MapPinIcon';

interface SpotDetailProps {
  spot: AmalaSpot;
  onBack: () => void;
}

const SpotDetail: React.FC<SpotDetailProps> = ({ spot, onBack }) => {
  // The google.maps.places.PlaceResult photo object is different from our AmalaSpot's imageUrls.
  // We prioritize the Google Photos if they exist.
  const photo = spot.photos?.[0]?.getUrl ? spot.photos[0].getUrl({ maxWidth: 800, maxHeight: 800 }) : spot.imageUrls?.[0];

  const isFromGoogle = !!spot.vicinity; // A simple check to see if this is likely a Google Places result

  return (
    <div className="p-4 md:p-6 animate-fade-in">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-300 hover:text-white mb-6">
        <ChevronLeftIcon className="w-5 h-5" />
        Back to results
      </button>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        <div className="md:col-span-2">
          {photo ? (
            <img
              src={photo}
              alt={spot.name}
              className="w-full h-auto object-cover rounded-lg bg-brand-dark"
            />
          ) : (
            <div className="w-full h-64 bg-brand-dark rounded-lg flex items-center justify-center">
              <p className="text-gray-500">No image available</p>
            </div>
          )}
        </div>
        <div className="md:col-span-3">
          <h2 className="text-3xl font-bold text-white mb-2">{spot.name}</h2>

          {isFromGoogle && spot.vicinity && (
            <p className="flex items-center gap-2 text-gray-400 mb-4">
              <MapPinIcon className="w-5 h-5" />
              {spot.vicinity}
            </p>
          )}

          {isFromGoogle && spot.rating && (
            <div className="flex items-center gap-2 text-yellow-400 mb-4">
              <StarIcon className="w-6 h-6" />
              <span className="text-xl font-bold">{spot.rating}</span>
              <span className="text-gray-400">({spot.user_ratings_total} reviews)</span>
            </div>
          )}

          <h3 className="text-lg font-semibold text-white mt-6 mb-2">Description</h3>
          <p className="text-gray-300 leading-relaxed mb-6">{spot.description || "No description available."}</p>

          {!isFromGoogle && spot.source && (
            <div className="bg-brand-dark p-4 rounded-lg mb-4">
              <p className="text-sm text-gray-300 font-semibold">
                Mentioned on: <span className="text-brand-orange">{spot.source}</span>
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

          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-white/10">
            <button className="w-full bg-brand-orange text-white font-semibold px-6 py-3 rounded-xl hover:bg-orange-600 transition-colors">
              Contact Place
            </button>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.name)}&query_place_id=${spot.place_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center bg-white/10 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/20 transition-colors"
            >
              Verify on Map
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpotDetail;
