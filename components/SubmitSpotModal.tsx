import React, { useState } from 'react';
import { AmalaSpot, User } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { PencilSquareIcon } from './icons/PencilSquareIcon';

interface SubmitSpotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (spotData: Omit<AmalaSpot, 'place_id' | 'rating' | 'user_ratings_total'>) => void;
  user: User;
}

const SubmitSpotModal: React.FC<SubmitSpotModalProps> = ({ isOpen, onClose, onSubmit, user }) => {
  const [name, setName] = useState('');
  const [vicinity, setVicinity] = useState('');
  const [description, setDescription] = useState('');
  const [priceBand, setPriceBand] = useState<AmalaSpot['priceBand']>('$$');
  const [hours, setHours] = useState('');
  const [amalaFocus, setAmalaFocus] = useState<AmalaSpot['amalaFocus']>('Gbegiri & Ewedu');
  const [photoProofUrl, setPhotoProofUrl] = useState<string>('');

  if (!isOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoProofUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !vicinity) {
      alert('Please fill in at least the name and address.');
      return;
    }
    onSubmit({ name, vicinity, description, priceBand, hours, amalaFocus, photoProofUrl, submittedBy: user.name });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
      <div className="bg-brand-dark-gray border border-white/10 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <header className="p-4 border-b border-white/10 flex justify-between items-center flex-shrink-0">
          <div className="flex items-center gap-3"><PencilSquareIcon className="w-6 h-6 text-brand-orange" /><h2 className="text-lg font-semibold text-white">Submit a New Spot</h2></div>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-white/10 hover:text-white" aria-label="Close modal"><CloseIcon className="w-6 h-6" /></button>
        </header>
        
        <form onSubmit={handleSubmit} className="p-6 flex-grow overflow-y-auto space-y-4">
          <div><label htmlFor="spot-name" className="block text-sm font-medium text-gray-300 mb-1">Spot Name*</label><input type="text" id="spot-name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full bg-brand-dark/50 border border-white/20 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-orange" placeholder="e.g., Mama Ope's Amala" /></div>
          <div><label htmlFor="spot-address" className="block text-sm font-medium text-gray-300 mb-1">Address / Vicinity*</label><input type="text" id="spot-address" value={vicinity} onChange={(e) => setVicinity(e.target.value)} required className="w-full bg-brand-dark/50 border border-white/20 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-orange" placeholder="e.g., 123 Allen Avenue, Ikeja" /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label htmlFor="price-band" className="block text-sm font-medium text-gray-300 mb-1">Price Band</label><select id="price-band" value={priceBand} onChange={(e) => setPriceBand(e.target.value as AmalaSpot['priceBand'])} className="w-full bg-brand-dark/50 border border-white/20 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-orange"><option value="$">$ (Affordable)</option><option value="$$">$$ (Average)</option><option value="$$$">$$$ (Pricey)</option></select></div>
            <div><label htmlFor="amala-focus" className="block text-sm font-medium text-gray-300 mb-1">Amala Focus</label><select id="amala-focus" value={amalaFocus} onChange={(e) => setAmalaFocus(e.target.value as AmalaSpot['amalaFocus'])} className="w-full bg-brand-dark/50 border border-white/20 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-orange"><option>Gbegiri & Ewedu</option><option>Just Ewedu</option><option>Other</option></select></div>
          </div>
          <div><label htmlFor="spot-hours" className="block text-sm font-medium text-gray-300 mb-1">Hours</label><input type="text" id="spot-hours" value={hours} onChange={(e) => setHours(e.target.value)} className="w-full bg-brand-dark/50 border border-white/20 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-orange" placeholder="e.g., 10am - 9pm daily" /></div>
          <div><label htmlFor="spot-description" className="block text-sm font-medium text-gray-300 mb-1">Why is it great?</label><textarea id="spot-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full bg-brand-dark/50 border border-white/20 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-orange" placeholder="The texture, the soup, the vibe..." /></div>
          <div><label htmlFor="photo-proof" className="block text-sm font-medium text-gray-300 mb-1">Photo Proof (Optional)</label><input type="file" id="photo-proof" accept="image/*" onChange={handlePhotoUpload} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-orange/20 file:text-brand-orange hover:file:bg-brand-orange/30"/>{photoProofUrl && <img src={photoProofUrl} alt="Preview" className="mt-2 rounded-lg max-h-40"/>}</div>
        </form>

        <footer className="p-4 border-t border-white/10 flex justify-end flex-shrink-0">
          <button type="submit" onClick={handleSubmit} className="bg-brand-orange text-white font-semibold px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-lg">Submit Spot</button>
        </footer>
      </div>
    </div>
  );
};

export default SubmitSpotModal;
