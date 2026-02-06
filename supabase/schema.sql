-- ============================================================
-- Heer - Supabase Database Schema
-- Hyper-local music radio for real places
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- Users table
-- ============================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('listener', 'business')),
  preferred_service TEXT CHECK (preferred_service IN ('spotify', 'apple_music', 'youtube_music')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Venues table
-- ============================================================
CREATE TABLE venues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'cafe', 'bar', 'restaurant', 'shop', 'gym', 'cultural_space', 'other'
  )),
  logo_url TEXT,
  cover_url TEXT,
  brand_color TEXT,
  operating_hours JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for geo queries
CREATE INDEX idx_venues_geo ON venues (latitude, longitude);
CREATE INDEX idx_venues_active ON venues (is_active) WHERE is_active = true;
CREATE INDEX idx_venues_owner ON venues (owner_id);

-- ============================================================
-- Now Playing table
-- Tracks the currently playing song at each venue
-- ============================================================
CREATE TABLE now_playing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  track_id TEXT NOT NULL,
  track_name TEXT NOT NULL,
  artist_name TEXT NOT NULL,
  album_name TEXT NOT NULL,
  album_art_url TEXT NOT NULL,
  dominant_color TEXT NOT NULL DEFAULT '#888888',
  service TEXT NOT NULL CHECK (service IN ('spotify', 'apple_music', 'youtube_music')),
  service_uri TEXT NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_now_playing_venue ON now_playing (venue_id);
CREATE INDEX idx_now_playing_updated ON now_playing (updated_at DESC);

-- ============================================================
-- Saved Tracks table
-- Tracks saved by listeners
-- ============================================================
CREATE TABLE saved_tracks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  track_name TEXT NOT NULL,
  artist_name TEXT NOT NULL,
  album_art_url TEXT NOT NULL,
  service TEXT NOT NULL CHECK (service IN ('spotify', 'apple_music', 'youtube_music')),
  service_uri TEXT NOT NULL,
  venue_id UUID REFERENCES venues(id) ON DELETE SET NULL,
  venue_name TEXT NOT NULL,
  venue_city TEXT NOT NULL DEFAULT '',
  saved_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, service_uri)
);

CREATE INDEX idx_saved_tracks_user ON saved_tracks (user_id, saved_at DESC);

-- ============================================================
-- Venue Likes table
-- Music likes for venues (not business reviews)
-- ============================================================
CREATE TABLE venue_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, venue_id)
);

CREATE INDEX idx_venue_likes_venue ON venue_likes (venue_id);

-- ============================================================
-- Row Level Security Policies
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE now_playing ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE venue_likes ENABLE ROW LEVEL SECURITY;

-- Users: can read own profile, insert on signup
CREATE POLICY "Users can read own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Venues: anyone can read active venues, owners can manage their own
CREATE POLICY "Anyone can read active venues" ON venues
  FOR SELECT USING (is_active = true);

CREATE POLICY "Business owners can insert venues" ON venues
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Business owners can update own venues" ON venues
  FOR UPDATE USING (auth.uid() = owner_id);

-- Now Playing: anyone can read, venue owners can manage
CREATE POLICY "Anyone can read now playing" ON now_playing
  FOR SELECT USING (true);

CREATE POLICY "Venue owners can manage now playing" ON now_playing
  FOR ALL USING (
    venue_id IN (SELECT id FROM venues WHERE owner_id = auth.uid())
  );

-- Saved Tracks: users manage their own
CREATE POLICY "Users can manage own saved tracks" ON saved_tracks
  FOR ALL USING (auth.uid() = user_id);

-- Venue Likes: users manage their own, anyone can count
CREATE POLICY "Users can manage own likes" ON venue_likes
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can count likes" ON venue_likes
  FOR SELECT USING (true);

-- ============================================================
-- Realtime configuration
-- Enable realtime for now_playing table
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE now_playing;

-- ============================================================
-- Seed data for demo purposes
-- ============================================================
INSERT INTO users (id, email, role) VALUES
  ('00000000-0000-0000-0000-000000000001', 'demo-cafe@heer.app', 'business'),
  ('00000000-0000-0000-0000-000000000002', 'demo-bar@heer.app', 'business'),
  ('00000000-0000-0000-0000-000000000003', 'demo-listener@heer.app', 'listener');

INSERT INTO venues (id, owner_id, name, address, latitude, longitude, category) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
   'The Midnight Brew', '23 Dizengoff St, Tel Aviv', 32.0780, 34.7740, 'cafe'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002',
   'Vinyl Underground', '8 Rothschild Blvd, Tel Aviv', 32.0630, 34.7730, 'bar');

INSERT INTO now_playing (venue_id, track_id, track_name, artist_name, album_name, album_art_url, dominant_color, service, service_uri) VALUES
  ('10000000-0000-0000-0000-000000000001',
   '3n3Ppam7vgaVa1iaRUc9Lp', 'Mr. Brightside', 'The Killers', 'Hot Fuss',
   'https://i.scdn.co/image/ab67616d0000b2739c284a6855c19e5dbeb55da8',
   '#E74C3C', 'spotify', 'spotify:track:3n3Ppam7vgaVa1iaRUc9Lp'),
  ('10000000-0000-0000-0000-000000000002',
   '7GhIk7Il098yCjg4BQjzvb', 'Night Fever', 'Bee Gees', 'Saturday Night Fever',
   'https://i.scdn.co/image/ab67616d0000b273e8e28219724c2423c2e0b1ab',
   '#F1C40F', 'spotify', 'spotify:track:7GhIk7Il098yCjg4BQjzvb');
