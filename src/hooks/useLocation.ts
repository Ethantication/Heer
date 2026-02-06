import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

interface LocationState {
  latitude: number;
  longitude: number;
  error: string | null;
  isLoading: boolean;
}

const DEFAULT_LOCATION = {
  latitude: 32.0853,
  longitude: 34.7818,
};

export function useLocation() {
  const [location, setLocation] = useState<LocationState>({
    ...DEFAULT_LOCATION,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    let isMounted = true;

    async function getLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
          if (isMounted) {
            setLocation(prev => ({
              ...prev,
              error: 'Location permission not granted',
              isLoading: false,
            }));
          }
          return;
        }

        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (isMounted) {
          setLocation({
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
            error: null,
            isLoading: false,
          });
        }
      } catch {
        if (isMounted) {
          setLocation(prev => ({
            ...prev,
            error: 'Failed to get location',
            isLoading: false,
          }));
        }
      }
    }

    getLocation();
    return () => { isMounted = false; };
  }, []);

  return location;
}
