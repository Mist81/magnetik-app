import MatchModal from '@/components/MatchModal';
import SwipeCard from '@/components/SwipeCard';
import { View, Text } from '@/components/Themed';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useFilterStore } from '@/store/filterStore';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';

export default function DiscoveryScreen() {
  const { user } = useAuth();
  const filters = useFilterStore();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMatch, setShowMatch] = useState(false);
  const [lastMatched, setLastMatched] = useState<any>(null);

  const fetchProfiles = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    try {
      // 1. Get current user's type to find the opposite
      const { data: userData } = await supabase
        .from('users')
        .select('user_type')
        .eq('id', user.id)
        .single();

      const targetType = userData?.user_type === 'creator' ? 'connector' : 'creator';

      // 2. Query users of opposite type who haven't been swiped yet
      // This is a simplified version of the filter logic
      let query = supabase
        .from('users')
        .select(`
          *,
          user_interests(interest),
          creator_verifications(platform, follower_count)
        `)
        .eq('user_type', targetType)
        .neq('id', user.id);

      // Apply basic filters
      if (filters.verifiedOnly) {
        query = query.eq('is_verified', true);
      }

      // Filter out already swiped users
      const { data: swiped } = await supabase
        .from('swipes')
        .select('target_user_id')
        .eq('user_id', user.id);

      const swipedIds = swiped?.map(s => s.target_user_id) || [];
      if (swipedIds.length > 0) {
        query = query.not('id', 'in', `(${swipedIds.join(',')})`);
      }

      const { data, error } = await query.limit(10);

      if (error) throw error;

      // Local filtering for complex criteria (interests, etc)
      let filteredData = data || [];

      if (filters.selectedInterests.length > 0) {
        filteredData = filteredData.filter(profile =>
          profile.user_interests?.some((i: any) => filters.selectedInterests.includes(i.interest))
        );
      }

      if (targetType === 'creator' && filters.selectedPlatforms.length > 0) {
        filteredData = filteredData.filter(profile =>
          profile.creator_verifications?.some((v: any) => filters.selectedPlatforms.includes(v.platform))
        );
      }

      setProfiles(filteredData.map(p => ({
        ...p,
        name: p.username || 'User',
        image: p.profile_photo_url || 'https://images.unsplash.com/photo-1535711877426-382391630d88?w=400',
        role: p.user_type === 'creator' ? 'Creator' : 'Connector',
        followerCount: p.creator_verifications?.[0]?.follower_count || 0
      })));
    } catch (error) {
      console.error('Error fetching profiles:', error);
    } finally {
      setLoading(false);
    }
  }, [user, filters]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  const recordSwipe = async (targetId: string, type: 'like' | 'skip') => {
    const { error } = await supabase
      .from('swipes')
      .insert({
        user_id: user!.id,
        target_user_id: targetId,
        swipe_type: type
      });

    if (error) console.error('Error recording swipe:', error);

    // Check for mutual match
    if (type === 'like') {
      const { data: mutual } = await supabase
        .from('swipes')
        .select('id')
        .eq('user_id', targetId)
        .eq('target_user_id', user!.id)
        .eq('swipe_type', 'like')
        .single();

      if (mutual) {
        setLastMatched(profiles.find(p => p.id === targetId));
        setShowMatch(true);
      }
    }
  };

  const handleSwipeLeft = (profileId: string) => {
    recordSwipe(profileId, 'skip');
    setProfiles((prev) => prev.filter(p => p.id !== profileId));
  };

  const handleSwipeRight = (profileId: string) => {
    recordSwipe(profileId, 'like');
    setProfiles((prev) => prev.filter(p => p.id !== profileId));
  };

  if (loading && profiles.length === 0) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.tint} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {profiles.length > 0 ? (
        profiles.map((profile, index) => (
          <SwipeCard
            key={profile.id}
            profile={profile}
            onSwipeLeft={() => handleSwipeLeft(profile.id)}
            onSwipeRight={() => handleSwipeRight(profile.id)}
            onSwipeUp={() => handleSwipeRight(profile.id)} // Treat super like as like for now
            isFirst={index === 0}
          />
        )).reverse()
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No more profiles found.</Text>
          <TouchableOpacity onPress={fetchProfiles} style={[styles.retryButton, { backgroundColor: theme.tint }]}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      <MatchModal
        visible={showMatch}
        onClose={() => setShowMatch(false)}
        myImage="https://images.unsplash.com/photo-1535711877426-382391630d88?w=400"
        theirImage={lastMatched?.image}
        theirName={lastMatched?.name}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
  },
  retryButton: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  }
});
