import MatchModal from '@/components/MatchModal';
import SwipeCard from '@/components/SwipeCard';
import { View } from '@/components/Themed';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';

const DUMMY_PROFILES = [
  {
    id: '1',
    name: 'Sarah Chen',
    age: 24,
    role: 'Visual Artist',
    bio: 'Digital illustrator looking for collaboration on NFT collections and gaming assets.',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800',
    followerCount: '120K',
    platforms: ['Instagram', 'Youtube'],
  },
  {
    id: '2',
    name: 'Marcus Bell',
    age: 28,
    role: 'Music Producer',
    bio: 'Hip-hop and RnB producer. Looking for vocalists to jump on new beats.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800',
    followerCount: '45K',
    platforms: ['Spotify', 'Youtube'],
  },
  {
    id: '3',
    name: 'Elena Rodriguez',
    age: 26,
    role: 'Fashion Designer',
    bio: 'Sustainable fashion enthusiast. Seeking photographers for my next collection launch.',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800',
    followerCount: '89K',
    platforms: ['Instagram', 'Tiktok'],
  },
  {
    id: '4',
    name: 'Kevin Park',
    age: 30,
    role: 'Tech Reviewer',
    bio: 'YouTube tech reviewer. Interested in networking with brands and other creators.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
    followerCount: '1.2M',
    platforms: ['Youtube', 'Twitter'],
  },
];

export default function DiscoveryScreen() {
  const [profiles, setProfiles] = useState(DUMMY_PROFILES);
  const [showMatch, setShowMatch] = useState(false);
  const [lastMatched, setLastMatched] = useState(DUMMY_PROFILES[0]);

  const handleSwipeLeft = () => {
    setProfiles((prev) => prev.slice(1));
  };

  const handleSwipeRight = () => {
    // Randomly trigger match for demo
    if (Math.random() > 0.5) {
      setLastMatched(profiles[0]);
      setShowMatch(true);
    }
    setProfiles((prev) => prev.slice(1));
  };

  const handleSwipeUp = () => {
    // Super Like Premium feature
    setLastMatched(profiles[0]);
    setShowMatch(true);
    setProfiles((prev) => prev.slice(1));
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {profiles.map((profile, index) => (
        <SwipeCard
          key={profile.id}
          profile={profile}
          onSwipeLeft={handleSwipeLeft}
          onSwipeRight={handleSwipeRight}
          onSwipeUp={handleSwipeUp}
          isFirst={index === 0}
        />
      )).reverse()}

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
});
