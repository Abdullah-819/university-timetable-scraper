import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  Dimensions,
} from 'react-native';
import { GraduationCap, Sparkles } from 'lucide-react-native';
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
      <StatusBar barStyle="light-content" backgroundColor="#2C0B66" />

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
              <GraduationCap size={44} color="#E4DA72" strokeWidth={2.2} />
            </View>
          </View>
        </View>

        {/* University Title & Subtitle */}
        <Text style={styles.uniSubtitle}>ESTD. 1998 • SAHIWAL CAMPUS</Text>
        <Text style={styles.uniTitle}>COMSATS</Text>
        <Text style={styles.uniSubHeading}>UNIVERSITY ISLAMABAD</Text>

        <View style={styles.divider} />

        {/* App Title Badge */}
        <View style={styles.appBadge}>
          <Sparkles size={14} color="#E4DA72" style={{ marginRight: 6 }} strokeWidth={2.2} />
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
    backgroundColor: '#1E064A', // Deep Royal Purple Dark Background
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowTop: {
    position: 'absolute',
    top: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(149, 100, 221, 0.25)', // #9564DD glow
  },
  glowBottom: {
    position: 'absolute',
    bottom: -100,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(228, 218, 114, 0.12)', // #E4DA72 glow
  },
  contentContainer: {
    alignItems: 'center',
    paddingHorizontal: 24,
    width: '100%',
  },
  emblemWrapper: {
    marginBottom: 22,
  },
  emblemOuterRing: {
    width: 106,
    height: 106,
    borderRadius: 53,
    borderWidth: 2,
    borderColor: 'rgba(228, 218, 114, 0.4)', // #E4DA72 Gold Ring
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(149, 100, 221, 0.15)',
  },
  emblemInnerBox: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#3E0F8D', // #3E0F8D Deep Royal Purple
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E4DA72',
    shadowColor: '#E4DA72',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  uniSubtitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E4DA72', // Gold
    letterSpacing: 2.2,
    marginBottom: 6,
  },
  uniTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 4,
    textAlign: 'center',
  },
  uniSubHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#E9E0F8',
    letterSpacing: 3,
    marginBottom: 16,
    textAlign: 'center',
  },
  divider: {
    width: 52,
    height: 2.5,
    backgroundColor: '#E4DA72', // Gold accent line
    borderRadius: 2,
    marginBottom: 18,
  },
  appBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(62, 15, 141, 0.6)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(228, 218, 114, 0.35)',
    marginBottom: 36,
  },
  appBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  progressTrack: {
    width: width * 0.65,
    height: 5,
    backgroundColor: '#3E0F8D',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#E4DA72', // Gold progress bar
    borderRadius: 3,
  },
  footerNote: {
    fontSize: 11,
    color: '#9B90B0',
    fontWeight: '600',
  },
});
