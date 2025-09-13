export enum ScreenState {
  LOADING,
  LOGGED_OUT,
  LOGGED_IN,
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
}
