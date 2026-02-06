import { supabase } from './supabase';
import { Venue, NowPlaying, SavedTrack, VenuePin, PinState } from '../types';

const STALE_THRESHOLD_MS = 30 * 60 * 1000; // 30 minutes

function getPinState(nowPlaying: NowPlaying | null, isActive: boolean): PinState {
  if (!isActive || !nowPlaying) return 'off_air';

  const updatedAt = new Date(nowPlaying.updated_at).getTime();
  const now = Date.now();

  if (now - updatedAt > STALE_THRESHOLD_MS) return 'stale';
  return 'active';
}

export async function fetchVenuesInBounds(
  swLat: number,
  swLng: number,
  neLat: number,
  neLng: number,
): Promise<VenuePin[]> {
  const { data: venues, error } = await supabase
    .from('venues')
    .select('*')
    .eq('is_active', true)
    .gte('latitude', swLat)
    .lte('latitude', neLat)
    .gte('longitude', swLng)
    .lte('longitude', neLng);

  if (error || !venues) return [];

  const venueIds = venues.map(v => v.id);

  const { data: nowPlayingData } = await supabase
    .from('now_playing')
    .select('*')
    .in('venue_id', venueIds);

  const nowPlayingMap = new Map<string, NowPlaying>();
  nowPlayingData?.forEach(np => {
    nowPlayingMap.set(np.venue_id, np as NowPlaying);
  });

  return venues
    .map(venue => {
      const nowPlaying = nowPlayingMap.get(venue.id) || null;
      const pinState = getPinState(nowPlaying, venue.is_active);
      return {
        venue: venue as Venue,
        nowPlaying,
        pinState,
        likes: 0,
        listeners: 0,
      };
    })
    .filter(pin => pin.pinState !== 'off_air');
}

export async function fetchVenueDetail(venueId: string): Promise<{
  venue: Venue;
  nowPlaying: NowPlaying | null;
  recentTracks: NowPlaying[];
  likes: number;
  listeners: number;
} | null> {
  const { data: venue } = await supabase
    .from('venues')
    .select('*')
    .eq('id', venueId)
    .single();

  if (!venue) return null;

  const { data: nowPlaying } = await supabase
    .from('now_playing')
    .select('*')
    .eq('venue_id', venueId)
    .order('updated_at', { ascending: false })
    .limit(1)
    .single();

  const { data: recentTracks } = await supabase
    .from('now_playing')
    .select('*')
    .eq('venue_id', venueId)
    .order('updated_at', { ascending: false })
    .range(1, 5);

  const { count: likes } = await supabase
    .from('venue_likes')
    .select('*', { count: 'exact', head: true })
    .eq('venue_id', venueId);

  return {
    venue: venue as Venue,
    nowPlaying: nowPlaying as NowPlaying | null,
    recentTracks: (recentTracks || []) as NowPlaying[],
    likes: likes || 0,
    listeners: 0,
  };
}

export async function saveTrack(
  userId: string,
  nowPlaying: NowPlaying,
  venueName: string,
  venueCity: string,
): Promise<void> {
  await supabase.from('saved_tracks').upsert({
    user_id: userId,
    track_name: nowPlaying.track_name,
    artist_name: nowPlaying.artist_name,
    album_art_url: nowPlaying.album_art_url,
    service: nowPlaying.service,
    service_uri: nowPlaying.service_uri,
    venue_id: nowPlaying.venue_id,
    venue_name: venueName,
    venue_city: venueCity,
  });
}

export async function fetchSavedTracks(userId: string): Promise<SavedTrack[]> {
  const { data } = await supabase
    .from('saved_tracks')
    .select('*')
    .eq('user_id', userId)
    .order('saved_at', { ascending: false });

  return (data || []) as SavedTrack[];
}

export async function removeSavedTrack(trackId: string): Promise<void> {
  await supabase.from('saved_tracks').delete().eq('id', trackId);
}

export async function toggleVenueLike(userId: string, venueId: string): Promise<boolean> {
  const { data: existing } = await supabase
    .from('venue_likes')
    .select('id')
    .eq('user_id', userId)
    .eq('venue_id', venueId)
    .single();

  if (existing) {
    await supabase.from('venue_likes').delete().eq('id', existing.id);
    return false;
  } else {
    await supabase.from('venue_likes').insert({ user_id: userId, venue_id: venueId });
    return true;
  }
}

export function subscribeToVenueUpdates(
  venueIds: string[],
  onUpdate: (payload: NowPlaying) => void,
) {
  const channel = supabase
    .channel('now_playing_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'now_playing',
        filter: `venue_id=in.(${venueIds.join(',')})`,
      },
      (payload) => {
        if (payload.new) {
          onUpdate(payload.new as NowPlaying);
        }
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
