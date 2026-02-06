import { supabase } from './supabase';
import { Venue, VenueCategory, NowPlaying } from '../types';

export interface CreateVenueInput {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  category: VenueCategory;
  logo_url?: string;
  cover_url?: string;
  brand_color?: string;
  operating_hours?: Record<string, { open: string; close: string } | null>;
}

export async function createVenue(ownerId: string, input: CreateVenueInput): Promise<Venue> {
  const { data, error } = await supabase
    .from('venues')
    .insert({
      owner_id: ownerId,
      ...input,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Venue;
}

export async function updateVenue(venueId: string, updates: Partial<CreateVenueInput>): Promise<Venue> {
  const { data, error } = await supabase
    .from('venues')
    .update(updates)
    .eq('id', venueId)
    .select()
    .single();

  if (error) throw error;
  return data as Venue;
}

export async function getMyVenue(ownerId: string): Promise<Venue | null> {
  const { data } = await supabase
    .from('venues')
    .select('*')
    .eq('owner_id', ownerId)
    .single();

  return data as Venue | null;
}

export async function setVenueActive(venueId: string, active: boolean): Promise<void> {
  await supabase
    .from('venues')
    .update({ is_active: active })
    .eq('id', venueId);
}

export async function updateNowPlaying(
  venueId: string,
  track: {
    track_id: string;
    track_name: string;
    artist_name: string;
    album_name: string;
    album_art_url: string;
    dominant_color: string;
    service: string;
    service_uri: string;
  },
): Promise<NowPlaying> {
  const { data, error } = await supabase
    .from('now_playing')
    .upsert({
      venue_id: venueId,
      ...track,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data as NowPlaying;
}

export async function getVenueStats(venueId: string): Promise<{
  listeners: number;
  likes: number;
  totalTracksPlayed: number;
}> {
  const { count: likes } = await supabase
    .from('venue_likes')
    .select('*', { count: 'exact', head: true })
    .eq('venue_id', venueId);

  const { count: totalTracks } = await supabase
    .from('now_playing')
    .select('*', { count: 'exact', head: true })
    .eq('venue_id', venueId);

  return {
    listeners: 0,
    likes: likes || 0,
    totalTracksPlayed: totalTracks || 0,
  };
}
