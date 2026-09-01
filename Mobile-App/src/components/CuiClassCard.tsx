import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { MapPin, BookOpen, User, Sparkles } from 'lucide-react-native';
import { Session } from '../types';
import { Colors } from '../constants/theme';

interface CuiClassCardProps {
  session: Session;
  viewType?: 'teacher' | 'section';
  index?: number;
}

export const CuiClassCard: React.FC<CuiClassCardProps> = ({
  session,
  viewType = 'section',
  index = 0,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        delay: Math.min(index * 60, 300),
        useNativeDriver: true,
      }),
      Animated.timing(translateYAnim, {
        toValue: 0,
        duration: 350,
        delay: Math.min(index * 60, 300),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, translateYAnim, index]);

  // Determine theme according to user's 4-color palette
  const getSlotTheme = () => {
    const isMultiSlot = session.slots && session.slots.length > 1;
    const slotLabel = isMultiSlot
      ? `S${session.slots[0]}-S${session.slots[session.slots.length - 1]}`
      : `S${session.slots[0] || 1}`;

    if (session.is_lab || session.session_type?.toLowerCase().includes('lab')) {
      return {
        bg: '#FAF7DC', // Warm Gold / Yellow for Lab
        text: '#8A7B0A',
        pillBg: '#EFE7FA',
        pillText: '#3E0F8D',
        duration: isMultiSlot ? '2h 50m' : '1h 25m',
        slotName: slotLabel,
        typeTag: 'Lab',
      };
    }

    if (isMultiSlot) {
      return {
        bg: '#E9E0F8', // Violet tint for 2-hour lecture
        text: '#5B1EB8',
        pillBg: '#FAF7DC',
        pillText: '#8A7B0A',
        duration: '2h 50m',
        slotName: slotLabel,
        typeTag: '2-Hr Lecture',
      };
    }

    if (session.is_one_hr) {
      return {
        bg: '#EFE7FA', // Lavender Purple for 1-hour
        text: '#3E0F8D',
        pillBg: '#FAF7DC',
        pillText: '#8A7B0A',
        duration: '1h 25m',
        slotName: slotLabel,
        typeTag: '1-Hr Lecture',
      };
    }

    const slotIdx = session.slots[0] || 1;
    return {
      bg: slotIdx % 2 === 1 ? '#E9E0F8' : '#EEEEEE',
      text: '#3E0F8D',
      pillBg: '#FAF7DC',
      pillText: '#8A7B0A',
      duration: '1h 25m',
      slotName: slotLabel,
      typeTag: 'Lecture',
    };
  };

  const theme = getSlotTheme();

  // Clean course title with explicit (Lab) or (Lecture) tag
  const getDisplayCourseTitle = () => {
    let title = session.course;
    if (session.is_lab && !title.toLowerCase().includes('lab')) {
      return `${title} (Lab)`;
    }
    if (session.is_one_hr && !title.toLowerCase().includes('1 hr') && !title.toLowerCase().includes('lab')) {
      return `${title} (1 hr)`;
    }
    return title;
  };

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: fadeAnim,
          transform: [{ translateY: translateYAnim }],
        },
      ]}
    >
      {/* Left Slot Block */}
      <View style={[styles.slotBlock, { backgroundColor: theme.bg }]}>
        <Text style={[styles.slotNameText, { color: theme.text }]}>{theme.slotName}</Text>
        <Text style={[styles.slotTimeText, { color: theme.text }]}>
          {session.start_time} - {session.end_time}
        </Text>
      </View>

      {/* Right Details Block */}
      <View style={styles.detailsBlock}>
        {/* Title & Duration Badge */}
        <View style={styles.titleRow}>
          <Text style={styles.courseTitle} numberOfLines={2}>
            {getDisplayCourseTitle()}
          </Text>

          <View style={[styles.durationPill, { backgroundColor: theme.pillBg }]}>
            <Text style={[styles.durationText, { color: theme.pillText }]}>{theme.duration}</Text>
          </View>
        </View>

        {/* Second Row: Section or Teacher */}
        <View style={styles.infoRow}>
          {viewType === 'teacher' ? (
            <>
              <BookOpen size={13} color={Colors.primaryLight} style={styles.infoIcon} strokeWidth={2.2} />
              <Text style={styles.infoText} numberOfLines={1}>
                {session.section || session.batch || 'Class Session'}
                {session.capacity ? ` (${session.capacity})` : ''}
              </Text>
            </>
          ) : (
            <>
              <User size={13} color={Colors.primaryLight} style={styles.infoIcon} strokeWidth={2.2} />
              <Text style={styles.infoText} numberOfLines={1}>
                {session.department ? `${session.department} ` : ''}
                {session.instructor}
              </Text>
            </>
          )}
        </View>

        {/* Third Row: Room Location */}
        <View style={styles.infoRow}>
          <MapPin size={13} color={Colors.primary} style={styles.infoIcon} strokeWidth={2.2} />
          <Text style={styles.roomText} numberOfLines={1}>
            {session.room}
            {session.capacity ? ` (${session.capacity})` : ''}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFEAF6',
  },
  slotBlock: {
    width: 68,
    height: 68,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  slotNameText: {
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 2,
    letterSpacing: -0.3,
  },
  slotTimeText: {
    fontSize: 8.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  detailsBlock: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 5,
  },
  courseTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: 6,
    lineHeight: 18,
  },
  durationPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  durationText: {
    fontSize: 10,
    fontWeight: '800',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  infoIcon: {
    marginRight: 6,
  },
  infoText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  roomText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '700',
  },
});
