export enum ScreenState {
  LOADING,
  LOGGED_OUT,
  LOGGED_IN,
  SIGNING_UP,
  SIGNING_IN, // New state for the sign-in flow
}

export interface User {
  name: string;
  isVerified: boolean;
  avatarUrl: string;
  email?: string; // Add email to user type
}

export interface Review {
  author: string;
  avatarUrl: string;
  rating: number;
  comment: string;
  timestamp: string;
}

export interface AmalaSpot {
  place_id: string;
  name: string;
  vicinity: string;
  rating: number;
  user_ratings_total: number;
  price_level?: number;
  photos?: { getUrl: () => string }[];
  opening_hours?: { isOpen: () => boolean };
  geometry?: {
    location: {
      lat: () => number;
      lng: () => number;
    };
  };
  // New verification fields
  verificationCount?: number;
  isVerified?: boolean;
  isAIVerified?: boolean;
  imageUrls?: string[]; // For AI-sourced images
  description?: string; // For AI-sourced description
  formatted_phone_number?: string; // For contact details in modal
  // MVP fields
  priceBand?: '$' | '$$' | '$$$';
  hours?: string;
  amalaFocus?: 'Gbegiri & Ewedu' | 'Just Ewedu' | 'Other';
  reviews?: Review[];
  submittedBy?: string;
  photoProofUrl?: string; // Data URL or remote URL
}

export interface GroundingChunk {
  web?: {
    // Fix: Made uri and title optional to match @google/genai's GroundingChunk type
    uri?: string;
    title?: string;
  };
}