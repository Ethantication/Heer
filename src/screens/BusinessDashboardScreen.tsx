import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Venue, NowPlaying } from '../types';
import { getMyVenue, setVenueActive, getVenueStats } from '../services/businessService';
import { supabase } from '../services/supabase';
import { spacing, radius, fontSize } from '../theme';
import { hexToRgba } from '../utils/colorExtractor';

const BusinessDashboardScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user, signOut } = useAuth();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [nowPlaying, setNowPlaying] = useState<NowPlaying | null>(null);
  const [stats, setStats] = useState({ listeners: 0, likes: 0, totalTracksPlayed: 0 });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  // Subscribe to now_playing updates
  useEffect(() => {
    if (!venue) return;

    const channel = supabase
      .channel('dashboard_now_playing')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'now_playing',
          filter: `venue_id=eq.${venue.id}`,
        },
        (payload) => {
          if (payload.new) {
            setNowPlaying(payload.new as NowPlaying);
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [venue?.id]);

  const loadData = async () => {
    if (!user) return;
    const myVenue = await getMyVenue(user.id);
    setVenue(myVenue);

    if (myVenue) {
      const venueStats = await getVenueStats(myVenue.id);
      setStats(venueStats);

      const { data: np } = await supabase
        .from('now_playing')
        .select('*')
        .eq('venue_id', myVenue.id)
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();
      if (np) setNowPlaying(np as NowPlaying);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [user]);

  const handleToggleActive = async () => {
    if (!venue) return;
    const newState = !venue.is_active;
    await setVenueActive(venue.id, newState);
    setVenue(prev => (prev ? { ...prev, is_active: newState } : null));
  };

  const dominantColor = nowPlaying?.dominant_color || '#888888';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.textTertiary}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.venueName, { color: colors.text }]}>
            {venue?.name || 'Your Venue'}
          </Text>
          <Text style={[styles.venueAddress, { color: colors.textSecondary }]}>
            {venue?.address || 'No address set'}
          </Text>
        </View>
        <TouchableOpacity onPress={signOut} style={styles.signOutButton}>
          <Feather name="log-out" size={20} color={colors.textTertiary} />
        </TouchableOpacity>
      </View>

      {/* ON AIR / OFF AIR Status */}
      <TouchableOpacity
        style={[
          styles.statusCard,
          {
            backgroundColor: venue?.is_active
              ? hexToRgba(dominantColor, 0.1)
              : colors.surface,
            borderColor: venue?.is_active ? dominantColor : colors.border,
          },
        ]}
        onPress={handleToggleActive}
        activeOpacity={0.7}
      >
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: venue?.is_active ? '#2ECC71' : colors.textTertiary,
              },
            ]}
          />
          <Text
            style={[
              styles.statusText,
              { color: venue?.is_active ? colors.text : colors.textSecondary },
            ]}
          >
            {venue?.is_active ? 'ON AIR' : 'OFF AIR'}
          </Text>
        </View>
        <Text style={[styles.statusHint, { color: colors.textTertiary }]}>
          Tap to {venue?.is_active ? 'go off air' : 'go on air'}
        </Text>
      </TouchableOpacity>

      {/* Now Playing */}
      {nowPlaying && (
        <View style={[styles.nowPlayingCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>
            NOW PLAYING
          </Text>
          <View style={styles.nowPlayingContent}>
            <Image
              source={{ uri: nowPlaying.album_art_url }}
              style={[styles.albumArt, { borderColor: dominantColor }]}
            />
            <View style={styles.trackInfo}>
              <Text style={[styles.trackName, { color: colors.text }]} numberOfLines={1}>
                {nowPlaying.track_name}
              </Text>
              <Text style={[styles.artistName, { color: colors.textSecondary }]} numberOfLines={1}>
                {nowPlaying.artist_name}
              </Text>
              <Text style={[styles.albumName, { color: colors.textTertiary }]} numberOfLines={1}>
                {nowPlaying.album_name}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Feather name="headphones" size={20} color={colors.textTertiary} />
          <Text style={[styles.statValue, { color: colors.text }]}>{stats.listeners}</Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Listeners</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Feather name="heart" size={20} color={colors.textTertiary} />
          <Text style={[styles.statValue, { color: colors.text }]}>{stats.likes}</Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Likes</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Feather name="music" size={20} color={colors.textTertiary} />
          <Text style={[styles.statValue, { color: colors.text }]}>{stats.totalTracksPlayed}</Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Tracks</Text>
        </View>
      </View>

      {/* Music Source */}
      <View style={[styles.sourceCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>
          MUSIC SOURCE
        </Text>
        <TouchableOpacity
          style={[styles.sourceButton, { backgroundColor: colors.background, borderColor: colors.border }]}
          activeOpacity={0.7}
        >
          <Feather name="link" size={18} color={colors.text} />
          <Text style={[styles.sourceButtonText, { color: colors.text }]}>
            Connect Spotify
          </Text>
          <Feather name="chevron-right" size={18} color={colors.textTertiary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.sourceButton, { backgroundColor: colors.background, borderColor: colors.border }]}
          activeOpacity={0.7}
        >
          <Feather name="link" size={18} color={colors.text} />
          <Text style={[styles.sourceButtonText, { color: colors.text }]}>
            Connect Apple Music
          </Text>
          <Feather name="chevron-right" size={18} color={colors.textTertiary} />
        </TouchableOpacity>
      </View>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 70,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  venueName: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  venueAddress: {
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
  },
  signOutButton: {
    padding: spacing.sm,
  },
  statusCard: {
    marginHorizontal: spacing.xl,
    padding: spacing.xl,
    borderRadius: radius.xl,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusText: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    letterSpacing: 2,
  },
  statusHint: {
    fontSize: fontSize.xs,
    marginTop: spacing.sm,
  },
  nowPlayingCard: {
    marginHorizontal: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  nowPlayingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  albumArt: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    borderWidth: 2,
  },
  trackInfo: {
    flex: 1,
    marginLeft: spacing.lg,
  },
  trackName: {
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  artistName: {
    fontSize: fontSize.md,
    marginTop: 2,
  },
  albumName: {
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    gap: spacing.xs,
  },
  statValue: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: fontSize.xs,
  },
  sourceCard: {
    marginHorizontal: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
  },
  sourceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  sourceButtonText: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
});

export default BusinessDashboardScreen;
