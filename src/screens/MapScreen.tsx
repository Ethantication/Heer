import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import MapboxGL from '@rnmapbox/maps';
import BottomSheet from '@gorhom/bottom-sheet';
import { useTheme } from '../context/ThemeContext';
import VenuePinComponent from '../components/VenuePin';
import VenueBottomSheet from '../components/VenueBottomSheet';
import { VenuePin } from '../types';
import { fetchVenuesInBounds, subscribeToVenueUpdates } from '../services/venueService';
import { NowPlaying } from '../types';

// Set your Mapbox access token
MapboxGL.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_TOKEN || '');

const LIGHT_MAP_STYLE = 'mapbox://styles/mapbox/light-v11';
const DARK_MAP_STYLE = 'mapbox://styles/mapbox/dark-v11';

const DEFAULT_CENTER: [number, number] = [34.7818, 32.0853]; // Tel Aviv
const DEFAULT_ZOOM = 14;

const MapScreen: React.FC = () => {
  const { isDark, colors } = useTheme();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const cameraRef = useRef<MapboxGL.Camera>(null);
  const [pins, setPins] = useState<VenuePin[]>([]);
  const [selectedPin, setSelectedPin] = useState<VenuePin | null>(null);
  const [zoomLevel, setZoomLevel] = useState(DEFAULT_ZOOM);
  const [isLoading, setIsLoading] = useState(true);

  // Load venues on mount
  useEffect(() => {
    loadVenues();
  }, []);

  // Subscribe to real-time updates
  useEffect(() => {
    if (pins.length === 0) return;

    const venueIds = pins.map(p => p.venue.id);
    const unsubscribe = subscribeToVenueUpdates(venueIds, (updatedNowPlaying: NowPlaying) => {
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

      // Update selected pin if it's the one that changed
      setSelectedPin(prev => {
        if (prev && prev.venue.id === updatedNowPlaying.venue_id) {
          return { ...prev, nowPlaying: updatedNowPlaying };
        }
        return prev;
      });
    });

    return unsubscribe;
  }, [pins.length]);

  const loadVenues = async () => {
    setIsLoading(true);
    try {
      // Default bounds around Tel Aviv
      const venues = await fetchVenuesInBounds(32.0, 34.7, 32.15, 34.85);
      setPins(venues);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePinPress = useCallback((pin: VenuePin) => {
    setSelectedPin(pin);
    bottomSheetRef.current?.snapToIndex(0);
  }, []);

  const handleBottomSheetClose = useCallback(() => {
    setSelectedPin(null);
  }, []);

  const handleRegionChange = useCallback(async (feature: GeoJSON.Feature) => {
    const properties = feature.properties;
    if (properties?.zoomLevel) {
      setZoomLevel(properties.zoomLevel);
    }

    // Load venues for new bounds
    if (properties?.visibleBounds) {
      const bounds = properties.visibleBounds as [[number, number], [number, number]];
      const venues = await fetchVenuesInBounds(
        bounds[1][1], // SW lat
        bounds[1][0], // SW lng
        bounds[0][1], // NE lat
        bounds[0][0], // NE lng
      );
      setPins(venues);
    }
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MapboxGL.MapView
        style={styles.map}
        styleURL={isDark ? DARK_MAP_STYLE : LIGHT_MAP_STYLE}
        logoEnabled={false}
        attributionEnabled={false}
        compassEnabled={false}
        scaleBarEnabled={false}
        onRegionDidChange={handleRegionChange}
      >
        <MapboxGL.Camera
          ref={cameraRef}
          defaultSettings={{
            centerCoordinate: DEFAULT_CENTER,
            zoomLevel: DEFAULT_ZOOM,
          }}
        />

        <MapboxGL.UserLocation visible animated />

        {/* Venue Pins */}
        {pins.map(pin => (
          <MapboxGL.MarkerView
            key={pin.venue.id}
            id={`venue-${pin.venue.id}`}
            coordinate={[pin.venue.longitude, pin.venue.latitude]}
          >
            <VenuePinComponent
              pin={pin}
              zoomLevel={zoomLevel}
              isSelected={selectedPin?.venue.id === pin.venue.id}
              onPress={() => handlePinPress(pin)}
            />
          </MapboxGL.MarkerView>
        ))}
      </MapboxGL.MapView>

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="small" color={colors.textTertiary} />
        </View>
      )}

      {/* Venue Bottom Sheet */}
      <VenueBottomSheet
        ref={bottomSheetRef}
        pin={selectedPin}
        onClose={handleBottomSheetClose}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});

export default MapScreen;
