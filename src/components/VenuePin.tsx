import React, { useEffect } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { VenuePin as VenuePinType } from '../types';
import { hexToRgba } from '../utils/colorExtractor';
import { PIN_SIZE } from '../theme';

interface VenuePinProps {
  pin: VenuePinType;
  zoomLevel: number;
  isSelected: boolean;
  onPress: () => void;
}

const ZOOM_THRESHOLD = 13;

const VenuePinComponent: React.FC<VenuePinProps> = ({ pin, zoomLevel, isSelected }) => {
  const pulse = useSharedValue(1);
  const scale = useSharedValue(1);

  const dominantColor = pin.nowPlaying?.dominant_color || '#888888';
  const showAlbumArt = zoomLevel >= ZOOM_THRESHOLD;
  const isStale = pin.pinState === 'stale';
  const size = showAlbumArt ? PIN_SIZE.large : PIN_SIZE.small;

  useEffect(() => {
    if (pin.pinState === 'active' && !isStale) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    }
  }, [pin.pinState, isStale, pulse]);

  useEffect(() => {
    scale.value = withTiming(isSelected ? 1.12 : 1, { duration: 200 });
  }, [isSelected, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value * scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value * 1.4 }],
    opacity: 0.3,
  }));

  return (
    <View style={styles.container}>
      {/* Glow effect */}
      {pin.pinState === 'active' && (
        <Animated.View
          style={[
            styles.glow,
            {
              width: size + 16,
              height: size + 16,
              borderRadius: (size + 16) / 2,
              backgroundColor: hexToRgba(dominantColor, 0.25),
            },
            glowStyle,
          ]}
        />
      )}

      <Animated.View
        style={[
          styles.pin,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: dominantColor,
            backgroundColor: showAlbumArt ? '#000' : dominantColor,
            opacity: isStale ? 0.5 : 1,
          },
          animatedStyle,
        ]}
      >
        {showAlbumArt && pin.nowPlaying?.album_art_url ? (
          <Image
            source={{ uri: pin.nowPlaying.album_art_url }}
            style={[
              styles.albumArt,
              {
                width: size - 4,
                height: size - 4,
                borderRadius: (size - 4) / 2,
              },
            ]}
          />
        ) : null}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
  },
  pin: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  albumArt: {
    resizeMode: 'cover',
  },
});

export default React.memo(VenuePinComponent);
