import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DoorOpen, Clock, CheckCircle2, Sparkles } from 'lucide-react-native';
import { CuiHeader } from '../components/CuiHeader';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ApiService } from '../api/client';
import { FreeRoomsResponse } from '../types';
import { Colors, SlotTimes } from '../constants/theme';

const DAYS_DATA = [
  { name: 'Monday', count: 162 },
  { name: 'Tuesday', count: 131 },
  { name: 'Wednesday', count: 119 },
  { name: 'Thursday', count: 135 },
  { name: 'Friday', count: 98 },
];

export const FreeSlotsScreen: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState<string>('Monday');
  const [selectedSlot, setSelectedSlot] = useState<number>(1);
  const [data, setData] = useState<FreeRoomsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchFreeRooms = useCallback(async () => {
    try {
      setLoading(true);
      const res = await ApiService.getFreeRooms(selectedDay, selectedSlot);
      setData(res);
    } catch (e) {
      console.log('Error loading free rooms', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDay, selectedSlot]);

  useEffect(() => {
    fetchFreeRooms();
  }, [fetchFreeRooms]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchFreeRooms();
  };

  const currentSlotInfo = SlotTimes.find((s) => s.id === selectedSlot) || SlotTimes[0];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <CuiHeader title="CUI Timetable" rightBadge="Vacant" />

      {/* Top Day Selector with Counts */}
      <View style={styles.daysContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.daysScroll}
        >
          {DAYS_DATA.map((d) => {
            const isSelected = selectedDay === d.name;
            return (
              <TouchableOpacity
                key={d.name}
                style={[styles.dayCard, isSelected && styles.dayCardActive]}
                onPress={() => setSelectedDay(d.name)}
                activeOpacity={0.7}
              >
                <Text style={[styles.dayName, isSelected && styles.dayNameActive]}>{d.name}</Text>
                <Text style={[styles.dayCount, isSelected && styles.dayCountActive]}>
                  ({d.count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Select Time Slot Header */}
      <View style={styles.slotSectionHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Clock size={16} color={Colors.primary} style={{ marginRight: 6 }} strokeWidth={2.2} />
          <Text style={styles.sectionHeading}>Select Time Slot</Text>
        </View>

        <View style={styles.availableCountBadge}>
          <Text style={styles.availableCountText}>
            {data?.total_available || 35} available
          </Text>
        </View>
      </View>

      {/* Horizontal Slot Cards */}
      <View style={styles.slotCardsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.slotsScroll}
        >
          {SlotTimes.map((s) => {
            const isSelected = selectedSlot === s.id;
            return (
              <TouchableOpacity
                key={s.id}
                style={[styles.slotCard, isSelected && styles.slotCardActive]}
                onPress={() => setSelectedSlot(s.id)}
                activeOpacity={0.7}
              >
                <Text style={[styles.slotIdText, isSelected && styles.slotIdTextActive]}>
                  {s.name}
                </Text>
                <Text style={[styles.slotTimeText, isSelected && styles.slotTimeTextActive]}>
                  {s.time}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Available Classrooms Header */}
      <View style={styles.roomsHeader}>
        <Text style={styles.sectionHeading}>Available Classrooms</Text>
        <View style={styles.availableTogglePill}>
          <View style={styles.toggleDot} />
          <Text style={styles.togglePillText}>Available</Text>
        </View>
      </View>

      {/* Free Rooms List */}
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <FlatList
          data={data?.free_rooms || []}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          renderItem={({ item }) => (
            <View style={styles.roomCard}>
              <View style={styles.roomIconBox}>
                <DoorOpen size={22} color={Colors.primary} strokeWidth={2.2} />
              </View>

              <View style={styles.roomDetails}>
                <Text style={styles.roomName}>{item} (63)</Text>
                <View style={styles.roomTimeRow}>
                  <Clock size={12} color={Colors.primaryLight} style={{ marginRight: 4 }} strokeWidth={2} />
                  <Text style={styles.roomTimeText}>
                    {currentSlotInfo.name} • {currentSlotInfo.time}
                  </Text>
                </View>
              </View>

              <View style={styles.availableBadge}>
                <CheckCircle2 size={12} color={Colors.success} style={{ marginRight: 4 }} strokeWidth={2.5} />
                <Text style={styles.availableBadgeText}>Available</Text>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              title="No Free Classrooms"
              message={`All rooms are occupied on ${selectedDay} during ${currentSlotInfo.name}.`}
              onRetry={onRefresh}
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  daysContainer: {
    paddingVertical: 14,
  },
  daysScroll: {
    paddingHorizontal: 16,
    gap: 10,
  },
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 95,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  dayCardActive: {
    backgroundColor: Colors.primary, // #3E0F8D
    borderColor: Colors.primary,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  dayName: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  dayNameActive: {
    color: '#FFFFFF',
  },
  dayCount: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  dayCountActive: {
    color: Colors.accentGold, // #E4DA72 gold text
  },
  slotSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  availableCountBadge: {
    backgroundColor: Colors.accentGoldLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  availableCountText: {
    fontSize: 12,
    color: '#8A7B0A',
    fontWeight: '800',
  },
  slotCardsWrapper: {
    marginBottom: 16,
  },
  slotsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  slotCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  slotCardActive: {
    backgroundColor: '#EFE7FA',
    borderColor: Colors.primary,
    borderWidth: 1.5,
  },
  slotIdText: {
    fontSize: 14,
    fontWeight: '900',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  slotIdTextActive: {
    color: Colors.primary,
  },
  slotTimeText: {
    fontSize: 9,
    color: Colors.textSecondary,
    fontWeight: '700',
  },
  slotTimeTextActive: {
    color: Colors.primaryLight,
  },
  roomsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  availableTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F7EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  toggleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#0D8A52',
    marginRight: 6,
  },
  togglePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0D8A52',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  roomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EFEAF6',
  },
  roomIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#EFE7FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  roomDetails: {
    flex: 1,
  },
  roomName: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 3,
  },
  roomTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roomTimeText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  availableBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F7EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  availableBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0D8A52',
  },
});
