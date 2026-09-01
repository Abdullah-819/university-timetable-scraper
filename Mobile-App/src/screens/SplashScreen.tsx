import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  Dimensions,
} from 'react-native';
import { GraduationCap, Sparkles, BookOpen } from 'lucide-react-native';
import { StorageService } from '../storage';
import { Colors } from '../constants/theme';

const { width } = Dimensions.get('window');

interface SplashScreenProps {
  navigation: any;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ navigation }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade & Scale in animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2200,
        useNativeDriver: false,
      }),
    ]).start();

    // Check if a batch is already selected
    const timer = setTimeout(async () => {
      const savedBatch = await StorageService.getBatch();
      if (savedBatch) {
        navigation.replace('MainTabs');
      } else {
        navigation.replace('BatchSelect');
      }
    }, 2400);

    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, progressAnim, navigation]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width * 0.65],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Decorative Glow Elements */}
      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />

      <Animated.View
        style={[
          styles.contentContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Crest / University Emblem Box */}
        <View style={styles.emblemWrapper}>
          <View style={styles.emblemOuterRing}>
            <View style={styles.emblemInnerBox}>
              <GraduationCap size={44} color={Colors.primary} />
            </View>
          </View>
        </View>

        {/* University Title & Subtitle */}
        <Text style={styles.uniSubtitle}>ESTD. 1998 • SAHIWAL CAMPUS</Text>
        <Text style={styles.uniTitle}>COMSATS</Text>
        <Text style={styles.uniSubHeading}>UNIVERSITY ISLAMABAD</Text>

        <View style={styles.divider} />

        {/* App Title */}
        <View style={styles.appBadge}>
          <Sparkles size={14} color={Colors.primary} style={{ marginRight: 5 }} />
          <Text style={styles.appBadgeText}>TIMETABLE & ACADEMIC MANAGER</Text>
        </View>

        {/* Animated Loading Bar */}
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
        </View>

        <Text style={styles.footerNote}>Initializing Academic Engine...</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowTop: {
    position: 'absolute',
    top: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
  },
  glowBottom: {
    position: 'absolute',
    bottom: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
  },
  contentContainer: {
    alignItems: 'center',
    paddingHorizontal: 24,
    width: '100%',
  },
  emblemWrapper: {
    marginBottom: 24,
  },
  emblemOuterRing: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 2,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.05)',
  },
  emblemInnerBox: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#111928',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.6)',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  uniSubtitle: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 2,
    marginBottom: 6,
  },
  uniTitle: {
    fontSize: 34,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 4,
    textAlign: 'center',
  },
  uniSubHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#CBD5E1',
    letterSpacing: 3,
    marginBottom: 16,
    textAlign: 'center',
  },
  divider: {
    width: 48,
    height: 2,
    backgroundColor: Colors.primary,
    borderRadius: 1,
    marginBottom: 18,
  },
  appBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#162238',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    marginBottom: 36,
  },
  appBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 1,
  },
  progressTrack: {
    width: width * 0.65,
    height: 4,
    backgroundColor: '#1E293B',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  footerNote: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '500',
  },
});
