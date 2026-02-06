import React, { useCallback, useMemo, forwardRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { VenuePin, NowPlaying } from '../types';
import { spacing, radius, fontSize } from '../theme';
import { openTrackInService, getServiceName, getServiceIcon } from '../services/musicService';
import { saveTrack, toggleVenueLike, fetchVenueDetail } from '../services/venueService';
import { hexToRgba, isLightColor } from '../utils/colorExtractor';

interface VenueBottomSheetProps {
  pin: VenuePin | null;
  onClose: () => void;
}

const VenueBottomSheet = forwardRef<BottomSheet, VenueBottomSheetProps>(
  ({ pin, onClose }, ref) => {
    const { colors } = useTheme();
    const { user } = useAuth();
    const [liked, setLiked] = useState(false);
    const [saved, setSaved] = useState(false);
    const [recentTracks, setRecentTracks] = useState<NowPlaying[]>([]);

    const snapPoints = useMemo(() => [180, '85%'], []);

    useEffect(() => {
      if (pin?.venue.id) {
        fetchVenueDetail(pin.venue.id).then(detail => {
          if (detail) {
            setRecentTracks(detail.recentTracks);
          }
        });
      }
    }, [pin?.venue.id]);

    const handleListen = useCallback(() => {
      if (pin?.nowPlaying) {
        openTrackInService(pin.nowPlaying.service, pin.nowPlaying.service_uri);
      }
    }, [pin]);

    const handleSave = useCallback(async () => {
      if (!user || !pin?.nowPlaying) return;
      await saveTrack(user.id, pin.nowPlaying, pin.venue.name, pin.venue.address);
      setSaved(true);
    }, [user, pin]);

    const handleLike = useCallback(async () => {
      if (!user || !pin) return;
      const isLiked = await toggleVenueLike(user.id, pin.venue.id);
      setLiked(isLiked);
    }, [user, pin]);

    if (!pin) return null;

    const dominantColor = pin.nowPlaying?.dominant_color || '#888888';
    const textOnColor = isLightColor(dominantColor) ? '#000000' : '#FFFFFF';

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        onClose={onClose}
        backgroundStyle={[
          styles.sheetBackground,
          { backgroundColor: colors.surface },
        ]}
        handleIndicatorStyle={{ backgroundColor: colors.textTertiary }}
      >
        {/* Compact View - Always Visible */}
        <View style={[styles.compactContainer, { borderBottomColor: colors.border }]}>
          {/* Album Art */}
          {pin.nowPlaying?.album_art_url ? (
            <Image
              source={{ uri: pin.nowPlaying.album_art_url }}
              style={[styles.compactAlbumArt, { borderColor: dominantColor }]}
            />
          ) : (
            <View
              style={[
                styles.compactAlbumArt,
                { backgroundColor: colors.shimmer, borderColor: colors.border },
              ]}
            >
              <Feather name="music" size={20} color={colors.textTertiary} />
            </View>
          )}

          <View style={styles.compactInfo}>
            <Text style={[styles.venueName, { color: colors.text }]} numberOfLines={1}>
              {pin.venue.name}
            </Text>
            {pin.nowPlaying ? (
              <>
                <Text style={[styles.trackName, { color: colors.text }]} numberOfLines={1}>
                  {pin.nowPlaying.track_name}
                </Text>
                <Text style={[styles.artistName, { color: colors.textSecondary }]} numberOfLines={1}>
                  {pin.nowPlaying.artist_name}
                </Text>
              </>
            ) : (
              <Text style={[styles.offAirText, { color: colors.textTertiary }]}>
                Off Air
              </Text>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.compactActions}>
            {pin.nowPlaying && (
              <>
                <TouchableOpacity
                  style={[styles.listenButton, { backgroundColor: dominantColor }]}
                  onPress={handleListen}
                  activeOpacity={0.8}
                >
                  <Feather name="play" size={16} color={textOnColor} />
                  <Text style={[styles.listenText, { color: textOnColor }]}>Listen</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSave} style={styles.iconButton}>
                  <Feather
                    name={saved ? 'check' : 'heart'}
                    size={20}
                    color={saved ? dominantColor : colors.icon}
                  />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Expanded View */}
        <BottomSheetScrollView style={styles.expandedContainer}>
          {/* Venue Cover */}
          {pin.venue.cover_url && (
            <Image
              source={{ uri: pin.venue.cover_url }}
              style={styles.coverImage}
            />
          )}

          {/* Venue Info */}
          <View style={[styles.section, { borderBottomColor: colors.borderSubtle }]}>
            <View style={styles.venueMetaRow}>
              <View
                style={[
                  styles.categoryBadge,
                  { backgroundColor: hexToRgba(dominantColor, 0.15) },
                ]}
              >
                <Text style={[styles.categoryText, { color: dominantColor }]}>
                  {pin.venue.category}
                </Text>
              </View>
              <TouchableOpacity onPress={handleLike}>
                <View style={styles.likeContainer}>
                  <Feather
                    name="heart"
                    size={16}
                    color={liked ? '#E74C3C' : colors.textTertiary}
                  />
                  <Text style={[styles.likeCount, { color: colors.textSecondary }]}>
                    {pin.likes + (liked ? 1 : 0)}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {pin.nowPlaying && (
              <View style={styles.serviceRow}>
                <Feather
                  name={getServiceIcon(pin.nowPlaying.service) as any}
                  size={14}
                  color={colors.textTertiary}
                />
                <Text style={[styles.serviceText, { color: colors.textTertiary }]}>
                  Playing on {getServiceName(pin.nowPlaying.service)}
                </Text>
              </View>
            )}
          </View>

          {/* Now Playing (Large) */}
          {pin.nowPlaying && (
            <View style={[styles.section, { borderBottomColor: colors.borderSubtle }]}>
              <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>
                NOW PLAYING
              </Text>
              <View style={styles.nowPlayingLarge}>
                <Image
                  source={{ uri: pin.nowPlaying.album_art_url }}
                  style={[styles.largeAlbumArt, { borderColor: dominantColor }]}
                />
                <View style={styles.nowPlayingInfo}>
                  <Text style={[styles.largeTrackName, { color: colors.text }]} numberOfLines={2}>
                    {pin.nowPlaying.track_name}
                  </Text>
                  <Text style={[styles.largeArtistName, { color: colors.textSecondary }]} numberOfLines={1}>
                    {pin.nowPlaying.artist_name}
                  </Text>
                  <Text style={[styles.albumName, { color: colors.textTertiary }]} numberOfLines={1}>
                    {pin.nowPlaying.album_name}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Recent Tracks */}
          {recentTracks.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>
                RECENTLY PLAYED
              </Text>
              {recentTracks.map((track, index) => (
                <View
                  key={`${track.track_id}-${index}`}
                  style={[
                    styles.recentTrack,
                    index < recentTracks.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Image
                    source={{ uri: track.album_art_url }}
                    style={styles.recentAlbumArt}
                  />
                  <View style={styles.recentInfo}>
                    <Text style={[styles.recentTrackName, { color: colors.text }]} numberOfLines={1}>
                      {track.track_name}
                    </Text>
                    <Text style={[styles.recentArtistName, { color: colors.textSecondary }]} numberOfLines={1}>
                      {track.artist_name}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Bottom Padding */}
          <View style={{ height: 40 }} />
        </BottomSheetScrollView>
      </BottomSheet>
    );
  },
);

const styles = StyleSheet.create({
  sheetBackground: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  compactAlbumArt: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactInfo: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.sm,
  },
  venueName: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  trackName: {
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  artistName: {
    fontSize: fontSize.sm,
    marginTop: 1,
  },
  offAirText: {
    fontSize: fontSize.sm,
    fontStyle: 'italic',
  },
  compactActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  listenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    gap: 4,
  },
  listenText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  iconButton: {
    padding: spacing.sm,
  },
  expandedContainer: {
    flex: 1,
  },
  coverImage: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sectionTitle: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  venueMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  categoryText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  likeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  likeCount: {
    fontSize: fontSize.sm,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  serviceText: {
    fontSize: fontSize.xs,
  },
  nowPlayingLarge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  largeAlbumArt: {
    width: 80,
    height: 80,
    borderRadius: radius.lg,
    borderWidth: 2,
  },
  nowPlayingInfo: {
    flex: 1,
    marginLeft: spacing.lg,
  },
  largeTrackName: {
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  largeArtistName: {
    fontSize: fontSize.md,
    marginTop: 2,
  },
  albumName: {
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  recentTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  recentAlbumArt: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
  },
  recentInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  recentTrackName: {
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  recentArtistName: {
    fontSize: fontSize.sm,
  },
});

export default VenueBottomSheet;
