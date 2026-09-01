import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DoorOpen, CheckCircle, XCircle, Clock } from 'lucide-react-native';
import { ApiService } from '../api/client';
import { FreeRoomsResponse } from '../types';
import { Header } from '../components/Header';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Colors, SlotTimes } from '../constants/theme';

export const FreeRoomsScreen: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState<string>('Monday');
  const [selectedSlot, setSelectedSlot] = useState<number>(1);
  const [data, setData] = useState<FreeRoomsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchFreeRooms = useCallback(async () => {
    try {
      const res = await ApiService.getFreeRooms(selectedDay, selectedSlot);
      setData(res);
    } catch (e) {
      console.log('Error fetching free rooms', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDay, selectedSlot]);

  useEffect(() => {
    setLoading(true);
    fetchFreeRooms();
  }, [fetchFreeRooms]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchFreeRooms();
  };

  const slots = [
    { slot: 1, label: 'Slot 1 (08:30-09:55)' },
    { slot: 2, label: 'Slot 2 (09:55-11:20)' },
    { slot: 3, label: 'Slot 3 (11:20-12:45)' },
    { slot: 4, label: 'Slot 4 (13:40-15:05)' },
    { slot: 5, label: 'Slot 5 (15:05-16:30)' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="Free Room Radar"
        subtitle={`Find Empty Classrooms on ${selectedDay}`}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        showDaySelector={true}
      />

      {/* Slot Selector Tabs */}
      <View style={styles.slotSelectorContainer}>
        <Text style={styles.slotHeading}>Select Time Slot:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.slotsScroll}>
          {slots.map((s) => {
            const isSelected = selectedSlot === s.slot;
            return (
              <TouchableOpacity
                key={s.slot}
                style={[styles.slotPill, isSelected && styles.slotPillActive]}
                onPress={() => setSelectedSlot(s.slot)}
                activeOpacity={0.7}
              >
                <Clock size={11} color={isSelected ? '#0B0F19' : Colors.primary} style={{ marginRight: 4 }} />
                <Text style={[styles.slotPillText, isSelected && styles.slotPillTextActive]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <ScrollView
          style={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
        >
          {/* Summary Stat Card */}
          <View style={styles.statCard}>
            <View style={styles.statItem}>
              <CheckCircle size={20} color={Colors.success} />
              <Text style={styles.statValue}>{data?.total_available || 0}</Text>
              <Text style={styles.statLabel}>Available Free</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <XCircle size={20} color={Colors.error} />
              <Text style={styles.statValue}>{data?.occupied_rooms.length || 0}</Text>
              <Text style={styles.statLabel}>Occupied</Text>
            </View>
          </View>

          {/* Free Rooms Grid */}
          <Text style={styles.sectionTitle}>
            ✨ Vacant Classrooms & Computer Labs ({data?.free_rooms.length || 0})
          </Text>

          <View style={styles.roomsGrid}>
            {data?.free_rooms.map((room) => {
              const isLab = room.toLowerCase().includes('lab');
              return (
                <View key={room} style={[styles.roomCard, isLab && styles.labRoomCard]}>
                  <DoorOpen size={16} color={isLab ? Colors.labBadgeText : Colors.primary} />
                  <Text style={styles.roomName}>{room}</Text>
                  <Text style={styles.roomStatusTag}>{isLab ? 'Lab' : 'Hall'}</Text>
                </View>
              );
            })}
          </View>

          {/* Occupied Rooms List */}
          {data?.occupied_rooms && data.occupied_rooms.length > 0 && (
            <View style={styles.occupiedSection}>
              <Text style={styles.occupiedTitle}>
                🔒 Currently Occupied ({data.occupied_rooms.length})
              </Text>
              <View style={styles.occupiedGrid}>
                {data.occupied_rooms.map((room) => (
                  <View key={room} style={styles.occupiedChip}>
                    <Text style={styles.occupiedText}>{room}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  slotSelectorContainer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  slotHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  slotsScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 6,
  },
  slotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  slotPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  slotPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  slotPillTextActive: {
    color: '#0B0F19',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  roomsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  roomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    gap: 8,
    minWidth: '47%',
    flexGrow: 1,
  },
  labRoomCard: {
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  roomName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
  },
  roomStatusTag: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    backgroundColor: Colors.primaryGlow,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  occupiedSection: {
    marginTop: 10,
    paddingBottom: 30,
  },
  occupiedTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textMuted,
    marginBottom: 8,
  },
  occupiedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  occupiedChip: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  occupiedText: {
    fontSize: 11,
    color: Colors.textMuted,
  },
});
