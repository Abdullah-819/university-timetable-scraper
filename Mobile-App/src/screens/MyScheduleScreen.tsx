import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SlidersHorizontal, Check, Plus, Trash2, Calendar, Sparkles } from 'lucide-react-native';
import { ApiService } from '../api/client';
import { StorageService } from '../storage';
import { Session, CourseInfo } from '../types';
import { ClassCard } from '../components/ClassCard';
import { Header } from '../components/Header';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Colors } from '../constants/theme';

export const MyScheduleScreen: React.FC = () => {
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>([]);
  const [allCourses, setAllCourses] = useState<CourseInfo[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [selectedDay, setSelectedDay] = useState<string>('Monday');

  // Load saved courses on mount
  useEffect(() => {
    const init = async () => {
      const saved = await StorageService.getMyCourses();
      if (saved && saved.length > 0) {
        setEnrolledCourses(saved);
      } else {
        // Default preset for demo
        const defaultPreset = ['Data Structures', 'Mobile Application Development', 'Linear Algebra'];
        setEnrolledCourses(defaultPreset);
        StorageService.setMyCourses(defaultPreset);
      }
    };
    init();
  }, []);

  // Fetch course list from backend
  useEffect(() => {
    const fetchAllCourses = async () => {
      try {
        const courses = await ApiService.getCourses();
        setAllCourses(courses);
      } catch (e) {
        console.log('Error fetching courses list', e);
      }
    };
    fetchAllCourses();
  }, []);

  // Fetch schedule for enrolled courses
  const fetchMySchedule = useCallback(async () => {
    if (!enrolledCourses.length) {
      setSessions([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const data = await ApiService.getMySchedule(enrolledCourses);
      const filteredByDay = data.sessions.filter(
        (s) => s.day.toLowerCase() === selectedDay.toLowerCase()
      );
      filteredByDay.sort((a, b) => a.start_time.localeCompare(b.start_time));
      setSessions(filteredByDay);
    } catch (err: any) {
      console.log('Error loading my schedule:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [enrolledCourses, selectedDay]);

  useEffect(() => {
    setLoading(true);
    fetchMySchedule();
  }, [fetchMySchedule]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMySchedule();
  };

  const toggleCourse = async (courseName: string) => {
    let updated: string[];
    if (enrolledCourses.includes(courseName)) {
      updated = enrolledCourses.filter((c) => c !== courseName);
    } else {
      updated = [...enrolledCourses, courseName];
    }
    setEnrolledCourses(updated);
    await StorageService.setMyCourses(updated);
  };

  const applyBatchPreset = async (batchNo: string) => {
    const matching = allCourses
      .filter((c) => c.batch.toLowerCase().includes(batchNo.toLowerCase()))
      .map((c) => c.course_name);

    if (matching.length) {
      setEnrolledCourses(matching);
      await StorageService.setMyCourses(matching);
      Alert.alert('Preset Applied', `Loaded ${matching.length} courses for ${batchNo}`);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="Personal Schedule"
        subtitle={`${enrolledCourses.length} Enrolled Courses • ${selectedDay}`}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        showDaySelector={true}
      />

      {/* Action Bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <SlidersHorizontal size={14} color="#0B0F19" style={{ marginRight: 6 }} />
          <Text style={styles.filterButtonText}>Manage Enrolled Courses</Text>
        </TouchableOpacity>
      </View>

      {/* Course Pills Scroll */}
      {enrolledCourses.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.coursesScroll}
        >
          {enrolledCourses.map((c) => (
            <View key={c} style={styles.courseChip}>
              <Text style={styles.courseChipText} numberOfLines={1}>{c}</Text>
              <TouchableOpacity onPress={() => toggleCourse(c)}>
                <Trash2 size={12} color={Colors.textMuted} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(item, index) => `${item.course}-${item.start_time}-${index}`}
          renderItem={({ item }) => <ClassCard session={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title={`No Classes for Your Courses on ${selectedDay}`}
              message="None of your enrolled courses have sessions scheduled on this day."
              onRetry={onRefresh}
            />
          }
        />
      )}

      {/* Course Selection Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>📚 Select Enrolled Courses</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalDone}>Done</Text>
              </TouchableOpacity>
            </View>

            {/* Quick Batch Presets */}
            <Text style={styles.presetHeading}>Quick Batch Presets:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetRow}>
              {['2024', '2023', '2022', '2021'].map((yr) => (
                <TouchableOpacity
                  key={yr}
                  style={styles.presetPill}
                  onPress={() => applyBatchPreset(yr)}
                >
                  <Sparkles size={11} color={Colors.primary} style={{ marginRight: 4 }} />
                  <Text style={styles.presetPillText}>Batch {yr}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <ScrollView style={styles.modalScroll}>
              {allCourses.map((item) => {
                const isChecked = enrolledCourses.includes(item.course_name);
                return (
                  <TouchableOpacity
                    key={item.course_name}
                    style={[styles.courseItem, isChecked && styles.courseItemActive]}
                    onPress={() => toggleCourse(item.course_name)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.courseItemLeft}>
                      <Text style={[styles.courseItemName, isChecked && styles.courseItemNameActive]}>
                        {item.course_name}
                      </Text>
                      <Text style={styles.courseItemMeta}>
                        {item.batch} • {item.department} {item.has_lab ? '• Lab Included' : ''}
                      </Text>
                    </View>

                    <View style={[styles.checkbox, isChecked && styles.checkboxActive]}>
                      {isChecked && <Check size={14} color="#0B0F19" />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  actionBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    borderRadius: 10,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0B0F19',
  },
  coursesScroll: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 8,
  },
  courseChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  courseChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textPrimary,
    maxWidth: 160,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  modalDone: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.primary,
  },
  presetHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  presetRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  presetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  presetPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  modalScroll: {
    marginBottom: 16,
  },
  courseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    backgroundColor: Colors.surfaceLight,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  courseItemActive: {
    borderColor: Colors.primary,
    backgroundColor: '#162238',
  },
  courseItemLeft: {
    flex: 1,
    marginRight: 10,
  },
  courseItemName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  courseItemNameActive: {
    color: Colors.primary,
  },
  courseItemMeta: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
});
