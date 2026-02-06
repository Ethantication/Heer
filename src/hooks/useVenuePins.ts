import { useState, useEffect, useCallback, useRef } from 'react';
import { VenuePin, NowPlaying } from '../types';
import { fetchVenuesInBounds, subscribeToVenueUpdates } from '../services/venueService';

interface MapBounds {
  swLat: number;
  swLng: number;
  neLat: number;
  neLng: number;
}

export function useVenuePins() {
  const [pins, setPins] = useState<VenuePin[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const loadPins = useCallback(async (bounds: MapBounds) => {
    setIsLoading(true);
    try {
      const venues = await fetchVenuesInBounds(
        bounds.swLat,
        bounds.swLng,
        bounds.neLat,
        bounds.neLng,
      );
      setPins(venues);

      // Unsubscribe from previous realtime connection
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }

      // Subscribe to realtime updates for visible venues
      if (venues.length > 0) {
        const venueIds = venues.map(v => v.venue.id);
        unsubscribeRef.current = subscribeToVenueUpdates(
          venueIds,
          (updatedNowPlaying: NowPlaying) => {
            setPins(prev =>
              prev.map(pin => {
                if (pin.venue.id === updatedNowPlaying.venue_id) {
                  return {
                    ...pin,
                    nowPlaying: updatedNowPlaying,
                    pinState: 'active' as const,
                  };
                }
                return pin;
              }),
            );
          },
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  return { pins, isLoading, loadPins };
}
