import React, { useState } from 'react';
import { AmalaSpot, User } from '../types';
import { StarIcon } from './icons/StarIcon';
import { CheckBadgeIcon } from './icons/CheckBadgeIcon';

interface SpotDetailProps {
  spot: AmalaSpot;
  user: User;
  onReviewSubmit: (spotId: string, reviewText: string, rating: number) => void;
}

const SpotDetail: React.FC<SpotDetailProps> = ({ spot, user, onReviewSubmit }) => {
  const photoUrl = spot.photoProofUrl || spot.photos?.[0]?.getUrl() || spot.imageUrls?.[0] || `https://picsum.photos/seed/${spot.place_id}/400/400`;
  const [newReview, setNewReview] = useState('');
  const [newRating, setNewRating] = useState(5);
  
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.trim() || !user.isVerified) return;
    onReviewSubmit(spot.place_id, newReview, newRating);
    setNewReview('');
    setNewRating(5);
  };
  
  return (
    <div className="p-4 text-white">
      <img src={photoUrl} alt={spot.name} className="w-full h-48 rounded-lg object-cover mb-4" />
      <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
        {spot.name}
        {spot.isVerified && <CheckBadgeIcon className="w-6 h-6 text-green-400" />}
      </h2>
      <p className="text-gray-400 mb-4">{spot.vicinity}</p>
      
      <div className="flex items-center gap-4 text-sm text-gray-300 mb-4">
        <div className="flex items-center gap-1"><StarIcon className="w-5 h-5 text-yellow-400" /><span>{spot.rating} ({spot.user_ratings_total} ratings)</span></div>
        {spot.priceBand && <span className="font-bold text-lg">{spot.priceBand}</span>}
      </div>
      
       {spot.hours && <p className="mb-2"><span className="font-semibold">Hours:</span> {spot.hours}</p>}
       {spot.amalaFocus && <p className="mb-4"><span className="font-semibold">Focus:</span> {spot.amalaFocus}</p>}
       {spot.description && <p className="text-gray-300 mb-4">{spot.description}</p>}
      
      <div className="border-t border-white/10 pt-4">
        <h3 className="text-lg font-semibold mb-3">Reviews</h3>
        <div className="space-y-4 mb-4 max-h-60 overflow-y-auto">
            {spot.reviews?.length ? spot.reviews.map((review, index) => (
                <div key={index} className="flex items-start gap-3">
                    <img src={review.avatarUrl} alt={review.author} className="w-10 h-10 rounded-full"/>
                    <div>
                        <div className="flex items-center gap-2">
                            <p className="font-semibold">{review.author}</p>
                             <div className="flex items-center gap-1"><StarIcon className="w-4 h-4 text-yellow-400" /><span>{review.rating}</span></div>
                        </div>
                        <p className="text-gray-300 text-sm">{review.comment}</p>
                    </div>
                </div>
            )) : <p className="text-gray-400 text-sm">No reviews yet. Be the first!</p>}
        </div>
        
        {user.isVerified && (
            <form onSubmit={handleSubmitReview}>
                 <h4 className="font-semibold mb-2">Add your review</h4>
                 <div className="flex items-center mb-2">
                     {[1,2,3,4,5].map(star => (
                         <button type="button" key={star} onClick={() => setNewRating(star)}>
                             <StarIcon className={`w-6 h-6 cursor-pointer ${newRating >= star ? 'text-yellow-400' : 'text-gray-500'}`} />
                         </button>
                     ))}
                 </div>
                <textarea value={newReview} onChange={(e) => setNewReview(e.target.value)} rows={3} placeholder="Share your experience..." className="w-full bg-brand-dark/50 border border-white/20 rounded-lg p-2 text-white mb-2" />
                <button type="submit" className="w-full bg-brand-orange text-white font-semibold py-2 rounded-lg hover:bg-orange-600 transition-colors">Submit Review</button>
            </form>
        )}
      </div>
    </div>
  );
};

export default SpotDetail;
