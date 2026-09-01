import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  GraduationCap,
  Search,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  BookOpen,
} from 'lucide-react-native';
import { StorageService } from '../storage';
import { Colors } from '../constants/theme';

interface BatchSelectScreenProps {
  navigation: any;
}

interface BatchCardData {
  id: string;
  batchName: string;
  yearLabel: string;
  section: string;
  semesterNo: string;
  courses: string[];
  color: string;
  borderActive: string;
}

const BATCH_PRESETS: BatchCardData[] = [
  {
    id: 'Batch 2024',
    batchName: 'Batch 2024 / FA24',
    yearLabel: '1st Year (Freshmen)',
    section: 'BCS-1A',
    semesterNo: 'Semester 1 & 2',
    courses: ['Programming Fundamentals', 'Calculus & Geometry', 'Applied Physics'],
    color: '#9564DD', // Violet
    borderActive: '#3E0F8D',
  },
  {
    id: 'Batch 2023',
    batchName: 'Batch 2023 / FA23',
    yearLabel: '2nd Year (Sophomore)',
    section: 'BCS-3A',
    semesterNo: 'Semester 3 & 4',
    courses: ['Data Structures', 'COAL Assembly', 'Digital Logic Design', 'Linear Algebra'],
    color: '#3E0F8D', // Deep Royal Purple
    borderActive: '#3E0F8D',
  },
  {
    id: 'Batch 2022',
    batchName: 'Batch 2022 / FA22',
    yearLabel: '3rd Year (Junior)',
    section: 'BCS-5A',
    semesterNo: 'Semester 5 & 6',
    courses: ['Mobile App Development', 'Web Development', 'Multivariable Calculus', 'HRM'],
    color: '#7A38D6', // Medium Violet
    borderActive: '#3E0F8D',
  },
  {
    id: 'Batch 2021',
    batchName: 'Batch 2021 / FA21',
    yearLabel: '4th Year (Senior)',
    section: 'BCS-7A',
    semesterNo: 'Semester 7 & 8',
    courses: ['Machine Learning', 'Compiler Construction', 'Information Security'],
    color: '#8A7B0A', // Warm Gold
    borderActive: '#3E0F8D',
  },
];

export const BatchSelectScreen: React.FC<BatchSelectScreenProps> = ({ navigation }) => {
  const [selectedBatch, setSelectedBatch] = useState<string>('Batch 2023');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleSelectBatch = async (batchId: string, courses: string[]) => {
    setSelectedBatch(batchId);
    await StorageService.setBatch(batchId);
    await StorageService.setMyCourses(courses);
  };

  const handleContinue = async () => {
    if (!selectedBatch.trim()) {
      Alert.alert('Selection Required', 'Please select or search your academic batch.');
      return;
    }
    await StorageService.setBatch(selectedBatch);
    navigation.replace('MainTabs');
  };

  const handleCustomSearchSubmit = async () => {
    if (searchQuery.trim()) {
      const customName = searchQuery.trim().startsWith('Batch')
        ? searchQuery.trim()
        : `Batch ${searchQuery.trim()}`;
      setSelectedBatch(customName);
      await StorageService.setBatch(customName);
      navigation.replace('MainTabs');
    }
  };

  const filteredBatches = BATCH_PRESETS.filter(
    (b) =>
      b.batchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.yearLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.section.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.courses.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.headerBg} />

      {/* Header Banner */}
      <View style={styles.header}>
        <View style={styles.headerIconBox}>
          <GraduationCap size={24} color="#E4DA72" strokeWidth={2.2} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerSubtitle}>COMSATS UNIVERSITY ISLAMABAD</Text>
          <Text style={styles.headerTitle}>Select Your Academic Batch</Text>
        </View>
      </View>

      <Text style={styles.infoText}>
        Select your batch to load your personalized weekly timetable and classrooms.
      </Text>

      {/* Search Input */}
      <View style={styles.searchBox}>
        <Search size={17} color={Colors.primaryLight} style={styles.searchIcon} strokeWidth={2.2} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search batch (e.g. 2023, FA23, BCS-3A)..."
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleCustomSearchSubmit}
        />
        {searchQuery.trim().length > 0 && (
          <TouchableOpacity onPress={handleCustomSearchSubmit} style={styles.searchGoBtn}>
            <Text style={styles.searchGoText}>Select</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Batch Cards Scroll */}
      <ScrollView style={styles.cardsScroll} showsVerticalScrollIndicator={false}>
        {filteredBatches.map((batch) => {
          const isSelected = selectedBatch === batch.id;
          return (
            <TouchableOpacity
              key={batch.id}
              style={[
                styles.batchCard,
                { borderLeftColor: batch.color },
                isSelected && styles.batchCardActive,
              ]}
              onPress={() => handleSelectBatch(batch.id, batch.courses)}
              activeOpacity={0.8}
            >
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <View style={styles.batchTitleRow}>
                    <Text style={styles.batchTitle}>{batch.batchName}</Text>
                    <View style={[styles.sectionTag, { backgroundColor: '#EFE7FA' }]}>
                      <Text style={[styles.sectionTagText, { color: Colors.primary }]}>
                        {batch.section}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.yearSubtitle}>
                    {batch.yearLabel} • {batch.semesterNo}
                  </Text>
                </View>

                <View style={[styles.checkCircle, isSelected && styles.checkCircleActive]}>
                  {isSelected && <CheckCircle2 size={22} color={Colors.primary} strokeWidth={2.5} />}
                </View>
              </View>

              {/* Courses Preview Chips */}
              <View style={styles.coursesPreview}>
                <BookOpen size={12} color={Colors.primaryLight} style={{ marginRight: 6, marginTop: 2 }} strokeWidth={2} />
                <Text style={styles.coursesListText} numberOfLines={2}>
                  {batch.courses.join(' • ')}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Bottom Continue Action */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinue}
          activeOpacity={0.85}
        >
          <Text style={styles.continueButtonText}>
            Continue to Timetable ({selectedBatch})
          </Text>
          <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary, // #3E0F8D
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(228, 218, 114, 0.3)',
  },
  headerIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E4DA72',
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E4DA72', // Gold
    letterSpacing: 1.5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  infoText: {
    fontSize: 12,
    color: Colors.textSecondary,
    paddingHorizontal: 20,
    marginTop: 14,
    marginBottom: 12,
    lineHeight: 18,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 11,
    color: Colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  searchGoBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  searchGoText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cardsScroll: {
    flex: 1,
    paddingHorizontal: 20,
  },
  batchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#EFEAF6',
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  batchCardActive: {
    borderColor: Colors.primary,
    backgroundColor: '#FAF8FD',
    shadowOpacity: 0.1,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  batchTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  batchTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  sectionTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sectionTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  yearSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D4CCE4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleActive: {
    borderColor: 'transparent',
  },
  coursesPreview: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F7F4FB',
    padding: 10,
    borderRadius: 10,
  },
  coursesListText: {
    fontSize: 11,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 16,
    fontWeight: '500',
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: '#FFFFFF',
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary, // #3E0F8D
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  continueButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
