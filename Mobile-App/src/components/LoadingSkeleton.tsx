import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Colors } from '../constants/theme';

export const LoadingSkeleton: React.FC = () => {
  const opacity = React.useRef(new Animated.Value(0.3)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <View style={styles.container}>
      {[1, 2, 3, 4].map((key) => (
        <Animated.View key={key} style={[styles.card, { opacity }]}>
          <View style={styles.topRow}>
            <View style={styles.timePlaceholder} />
            <View style={styles.badgePlaceholder} />
          </View>
          <View style={styles.titlePlaceholder} />
          <View style={styles.detailsRow}>
            <View style={styles.detailPlaceholder} />
            <View style={styles.roomPlaceholder} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  timePlaceholder: {
    width: 110,
    height: 14,
    borderRadius: 4,
    backgroundColor: Colors.surfaceLight,
  },
  badgePlaceholder: {
    width: 60,
    height: 16,
    borderRadius: 6,
    backgroundColor: Colors.surfaceLight,
  },
  titlePlaceholder: {
    width: '75%',
    height: 18,
    borderRadius: 4,
    backgroundColor: Colors.surfaceLight,
    marginBottom: 12,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailPlaceholder: {
    width: 120,
    height: 12,
    borderRadius: 4,
    backgroundColor: Colors.surfaceLight,
  },
  roomPlaceholder: {
    width: 50,
    height: 16,
    borderRadius: 6,
    backgroundColor: Colors.surfaceLight,
  },
});
