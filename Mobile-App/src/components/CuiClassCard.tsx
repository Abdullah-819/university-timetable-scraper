import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MapPin, Book, User } from 'lucide-react-native';
import { Session } from '../types';
import { Colors } from '../constants/theme';

interface CuiClassCardProps {
  session: Session;
  viewType?: 'teacher' | 'section'; // 'teacher' shows section, 'section' shows instructor
}

export const CuiClassCard: React.FC<CuiClassCardProps> = ({ session, viewType = 'section' }) => {
  // Determine pastel theme color based on session slot / type
  const getSlotTheme = () => {
    if (session.is_lab) {
      return {
        bg: Colors.slotGreen.bg,
        text: Colors.slotGreen.text,
        pillBg: '#FEF3C7',
        pillText: '#D97706',
        duration: '2h 50m',
        slotName: session.slots.length > 1 ? `S${session.slots[0]}-S${session.slots[session.slots.length - 1]}` : `S${session.slots[0] || 1}`,
      };
    }
    if (session.is_one_hr) {
      return {
        bg: Colors.slotPurple.bg,
        text: Colors.slotPurple.text,
        pillBg: Colors.slotBlue.tagBg,
        pillText: Colors.slotBlue.tagText,
        duration: '1h 25m',
        slotName: `S${session.slots[0] || 1}`,
      };
    }
    // Slot color variation for standard lectures
    const slotIdx = session.slots[0] || 1;
    if (slotIdx % 2 === 1) {
      return {
        bg: Colors.slotBlue.bg,
        text: Colors.slotBlue.text,
        pillBg: Colors.slotBlue.tagBg,
        pillText: Colors.slotBlue.tagText,
        duration: '1h 25m',
        slotName: `S${slotIdx}`,
      };
    }
    return {
      bg: Colors.slotAmber.bg,
      text: Colors.slotAmber.text,
      pillBg: Colors.slotBlue.tagBg,
      pillText: Colors.slotBlue.tagText,
      duration: '1h 25m',
      slotName: `S${slotIdx}`,
    };
  };

  const theme = getSlotTheme();

  return (
    <View style={styles.card}>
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
            {session.course}
          </Text>

          <View style={[styles.durationPill, { backgroundColor: theme.pillBg }]}>
            <Text style={[styles.durationText, { color: theme.pillText }]}>{theme.duration}</Text>
          </View>
        </View>

        {/* Second Row: Section or Teacher */}
        <View style={styles.infoRow}>
          {viewType === 'teacher' ? (
            <>
              <Book size={13} color={Colors.textSecondary} style={styles.infoIcon} />
              <Text style={styles.infoText} numberOfLines={1}>
                {session.section || session.batch || 'Class Session'}
                {session.capacity ? ` (${session.capacity})` : ''}
              </Text>
            </>
          ) : (
            <>
              <User size={13} color={Colors.textSecondary} style={styles.infoIcon} />
              <Text style={styles.infoText} numberOfLines={1}>
                {session.department ? `${session.department} ` : ''}
                {session.instructor}
              </Text>
            </>
          )}
        </View>

        {/* Third Row: Room Location */}
        <View style={styles.infoRow}>
          <MapPin size={13} color={Colors.textSecondary} style={styles.infoIcon} />
          <Text style={styles.infoText} numberOfLines={1}>
            {session.room}
            {session.capacity ? ` (${session.capacity})` : ''}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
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
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 2,
  },
  slotTimeText: {
    fontSize: 9,
    fontWeight: '600',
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
    marginBottom: 6,
  },
  courseTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: 6,
  },
  durationPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 12,
  },
  durationText: {
    fontSize: 10,
    fontWeight: '700',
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
    fontWeight: '500',
  },
});
