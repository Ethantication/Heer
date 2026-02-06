// ============================================================
// Heer - Type Definitions
// ============================================================

export type UserRole = 'listener' | 'business';

export type MusicService = 'spotify' | 'apple_music' | 'youtube_music';

export type VenueCategory =
  | 'cafe'
  | 'bar'
  | 'restaurant'
  | 'shop'
  | 'gym'
  | 'cultural_space'
  | 'other';

export type PinState = 'active' | 'stale' | 'off_air';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  preferred_service: MusicService | null;
  created_at: string;
}

export interface Venue {
  id: string;
  owner_id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  category: VenueCategory;
  logo_url: string | null;
  cover_url: string | null;
  brand_color: string | null;
  operating_hours: OperatingHours | null;
  is_active: boolean;
  created_at: string;
}

export interface OperatingHours {
  [day: string]: { open: string; close: string } | null;
}

export interface NowPlaying {
  id: string;
  venue_id: string;
  track_id: string;
  track_name: string;
  artist_name: string;
  album_name: string;
  album_art_url: string;
  dominant_color: string;
  service: MusicService;
  service_uri: string;
  started_at: string;
  updated_at: string;
}

export interface SavedTrack {
  id: string;
  user_id: string;
  track_name: string;
  artist_name: string;
  album_art_url: string;
  service: MusicService;
  service_uri: string;
  venue_id: string;
  venue_name: string;
  venue_city: string;
  saved_at: string;
}

export interface VenuePin {
  venue: Venue;
  nowPlaying: NowPlaying | null;
  pinState: PinState;
  likes: number;
  listeners: number;
}

export interface NextUp {
  track_name: string;
  artist_name: string;
  album_art_url: string;
}

export interface RecentTrack {
  track_name: string;
  artist_name: string;
  album_art_url: string;
  played_at: string;
}
