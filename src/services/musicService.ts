import * as Linking from 'expo-linking';
import { MusicService } from '../types';

// Deep link URIs for each music service
const SERVICE_SCHEMES: Record<MusicService, { trackUri: (id: string) => string; fallback: (id: string) => string }> = {
  spotify: {
    trackUri: (id: string) => `spotify:track:${id}`,
    fallback: (id: string) => `https://open.spotify.com/track/${id}`,
  },
  apple_music: {
    trackUri: (id: string) => `music://music.apple.com/song/${id}`,
    fallback: (id: string) => `https://music.apple.com/song/${id}`,
  },
  youtube_music: {
    trackUri: (id: string) => `https://music.youtube.com/watch?v=${id}`,
    fallback: (id: string) => `https://music.youtube.com/watch?v=${id}`,
  },
};

export async function openTrackInService(service: MusicService, serviceUri: string): Promise<void> {
  try {
    const canOpen = await Linking.canOpenURL(serviceUri);
    if (canOpen) {
      await Linking.openURL(serviceUri);
    } else {
      // Fall back to web URL
      const trackId = extractTrackId(serviceUri);
      const fallbackUrl = SERVICE_SCHEMES[service].fallback(trackId);
      await Linking.openURL(fallbackUrl);
    }
  } catch {
    // Last resort: try the service URI directly
    await Linking.openURL(serviceUri);
  }
}

function extractTrackId(uri: string): string {
  // Handle spotify:track:ID format
  const spotifyMatch = uri.match(/spotify:track:(.+)/);
  if (spotifyMatch) return spotifyMatch[1];

  // Handle URL formats
  const urlMatch = uri.match(/\/([^/?]+)(?:\?|$)/);
  if (urlMatch) return urlMatch[1];

  return uri;
}

export function getServiceIcon(service: MusicService): string {
  switch (service) {
    case 'spotify':
      return 'headphones';
    case 'apple_music':
      return 'music';
    case 'youtube_music':
      return 'play-circle';
    default:
      return 'music';
  }
}

export function getServiceName(service: MusicService): string {
  switch (service) {
    case 'spotify':
      return 'Spotify';
    case 'apple_music':
      return 'Apple Music';
    case 'youtube_music':
      return 'YouTube Music';
    default:
      return 'Music';
  }
}
