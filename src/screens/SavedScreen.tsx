import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { SavedTrack } from '../types';
import { fetchSavedTracks, removeSavedTrack } from '../services/venueService';
import { openTrackInService } from '../services/musicService';
import { spacing, radius, fontSize } from '../theme';

const SavedScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [tracks, setTracks] = useState<SavedTrack[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) loadTracks();
  }, [user]);

  const loadTracks = async () => {
    if (!user) return;
    const data = await fetchSavedTracks(user.id);
    setTracks(data);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTracks();
    setRefreshing(false);
  }, [user]);

  const handleTrackPress = (track: SavedTrack) => {
    openTrackInService(track.service, track.service_uri);
  };

  const handleRemove = async (trackId: string) => {
    await removeSavedTrack(trackId);
    setTracks(prev => prev.filter(t => t.id !== trackId));
  };

  const renderTrack = ({ item }: { item: SavedTrack }) => (
    <TouchableOpacity
      style={[styles.trackRow, { borderBottomColor: colors.borderSubtle }]}
      onPress={() => handleTrackPress(item)}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: item.album_art_url }}
        style={styles.albumArt}
      />
      <View style={styles.trackInfo}>
        <Text style={[styles.trackName, { color: colors.text }]} numberOfLines={1}>
          {item.track_name}
        </Text>
        <Text style={[styles.artistName, { color: colors.textSecondary }]} numberOfLines={1}>
          {item.artist_name}
        </Text>
        <View style={styles.venueRow}>
          <Feather name="map-pin" size={10} color={colors.textTertiary} />
          <Text style={[styles.venueName, { color: colors.textTertiary }]} numberOfLines={1}>
            {item.venue_name} · {item.venue_city}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => handleRemove(item.id)}
        style={styles.removeButton}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Feather name="x" size={16} color={colors.textTertiary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather name="heart" size={48} color={colors.textTertiary} />
      <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
        No saved tracks yet
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
        Discover music on the map and save{'\n'}tracks you love
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Saved</Text>
        <Text style={[styles.headerCount, { color: colors.textTertiary }]}>
          {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'}
        </Text>
      </View>

      <FlatList
        data={tracks}
        keyExtractor={item => item.id}
        renderItem={renderTrack}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.textTertiary}
          />
        }
        contentContainerStyle={tracks.length === 0 ? styles.emptyList : undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  headerCount: {
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  albumArt: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
  },
  trackInfo: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.sm,
  },
  trackName: {
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  artistName: {
    fontSize: fontSize.sm,
    marginTop: 1,
  },
  venueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  venueName: {
    fontSize: fontSize.xs,
  },
  removeButton: {
    padding: spacing.sm,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 120,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    marginTop: spacing.lg,
  },
  emptySubtitle: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  emptyList: {
    flex: 1,
  },
});

export default SavedScreen;
