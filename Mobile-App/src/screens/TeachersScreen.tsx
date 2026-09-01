import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, UserCheck, BookOpen, MapPin, X } from 'lucide-react-native';
import { ApiService } from '../api/client';
import { TeacherInfo, Session } from '../types';
import { Header } from '../components/Header';
import { ClassCard } from '../components/ClassCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Colors } from '../constants/theme';

export const TeachersScreen: React.FC = () => {
  const [teachers, setTeachers] = useState<TeacherInfo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Teacher schedule modal
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherInfo | null>(null);
  const [teacherSessions, setTeacherSessions] = useState<Session[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState<boolean>(false);

  const fetchTeachers = async () => {
    try {
      const data = await ApiService.getTeachers();
      setTeachers(data);
    } catch (e) {
      console.log('Error fetching teachers', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTeachers();
  };

  const openTeacherSchedule = async (teacher: TeacherInfo) => {
    setSelectedTeacher(teacher);
    setLoadingSchedule(true);
    try {
      const res = await ApiService.getTeacherSchedule(teacher.name);
      setTeacherSessions(res.sessions);
    } catch (e) {
      console.log('Error loading teacher schedule', e);
    } finally {
      setLoadingSchedule(false);
    }
  };

  const filteredTeachers = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.courses_taught.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Faculty Directory" subtitle="Search Instructors & Weekly Teaching Schedules" />

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Search size={16} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search instructor by name or course..."
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <FlatList
          data={filteredTeachers}
          keyExtractor={(item) => item.name}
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
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.teacherCard}
              onPress={() => openTeacherSchedule(item)}
              activeOpacity={0.7}
            >
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <UserCheck size={18} color={Colors.primary} />
                </View>

                <View style={styles.teacherMeta}>
                  <Text style={styles.teacherName}>{item.name}</Text>
                  <Text style={styles.teacherDept}>Department of {item.department}</Text>
                </View>

                <View style={styles.sessionCountBadge}>
                  <Text style={styles.sessionCountText}>{item.total_sessions} Classes</Text>
                </View>
              </View>

              <View style={styles.coursesRow}>
                <BookOpen size={12} color={Colors.textMuted} style={{ marginRight: 4 }} />
                <Text style={styles.coursesText} numberOfLines={1}>
                  {item.courses_taught.join(', ')}
                </Text>
              </View>

              {item.rooms_used.length > 0 && (
                <View style={styles.roomsRow}>
                  <MapPin size={12} color={Colors.textMuted} style={{ marginRight: 4 }} />
                  <Text style={styles.roomsText} numberOfLines={1}>
                    Rooms: {item.rooms_used.join(', ')}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <EmptyState
              title="No Faculty Found"
              message={`No teachers matching "${searchQuery}"`}
              onRetry={onRefresh}
            />
          }
        />
      )}

      {/* Teacher Weekly Schedule Modal */}
      <Modal visible={!!selectedTeacher} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>{selectedTeacher?.name}</Text>
                <Text style={styles.modalSubtitle}>Department of {selectedTeacher?.department} • Weekly Schedule</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedTeacher(null)} style={styles.closeBtn}>
                <X size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {loadingSchedule ? (
              <LoadingSkeleton />
            ) : (
              <ScrollView style={styles.modalScroll}>
                {teacherSessions.map((session, idx) => (
                  <View key={idx} style={{ marginBottom: 4 }}>
                    <Text style={styles.dayHeaderTag}>{session.day}</Text>
                    <ClassCard session={session} />
                  </View>
                ))}
              </ScrollView>
            )}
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    color: Colors.textPrimary,
    fontSize: 13,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  teacherCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primaryGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  teacherMeta: {
    flex: 1,
  },
  teacherName: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  teacherDept: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  sessionCountBadge: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sessionCountText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.primary,
  },
  coursesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  coursesText: {
    fontSize: 11,
    color: Colors.textSecondary,
    flex: 1,
  },
  roomsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roomsText: {
    fontSize: 11,
    color: Colors.textMuted,
    flex: 1,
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
    alignItems: 'flex-start',
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  modalSubtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  modalScroll: {
    marginBottom: 16,
  },
  dayHeaderTag: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 4,
    marginTop: 6,
  },
});
