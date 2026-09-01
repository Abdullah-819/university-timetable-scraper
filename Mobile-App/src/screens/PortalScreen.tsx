import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  GraduationCap,
  Server,
  Globe,
  Trash2,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  HelpCircle,
} from 'lucide-react-native';
import { CuiHeader } from '../components/CuiHeader';
import { StorageService } from '../storage';
import { ApiService } from '../api/client';
import { Colors } from '../constants/theme';

export const PortalScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const [activeBatch, setActiveBatch] = useState<string | null>(null);
  const [backendUrl, setBackendUrl] = useState<string>('');
  const [serverStatus, setServerStatus] = useState<string>('Testing...');
  const [sessionCount, setSessionCount] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const url = await StorageService.getBackendUrl();
    const batch = await StorageService.getBatch();
    setBackendUrl(url);
    setActiveBatch(batch || 'Batch 2023');
    testConnection(url);
  };

  const testConnection = async (urlToTest?: string) => {
    setServerStatus('Connecting...');
    try {
      if (urlToTest) {
        await StorageService.setBackendUrl(urlToTest);
      }
      const data = await ApiService.getStatus();
      setServerStatus('Online');
      setSessionCount(data.total_sessions);
    } catch {
      setServerStatus('Offline');
      setSessionCount(null);
    }
  };

  const handleSaveUrl = async () => {
    if (!backendUrl.trim()) return;
    setIsSaving(true);
    await StorageService.setBackendUrl(backendUrl);
    await testConnection(backendUrl);
    setIsSaving(false);
    Alert.alert('Saved', 'Backend API URL updated successfully!');
  };

  const handleClearCache = async () => {
    Alert.alert(
      'Clear Cache',
      'This will reset your cached timetable data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await StorageService.clearAll();
            Alert.alert('Cache Cleared', 'All local data has been reset.');
            loadSettings();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <CuiHeader title="CUI Portal & Settings" rightBadge="v1.0" />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Student Academic Profile Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.avatarBox}>
              <GraduationCap size={24} color="#E4DA72" strokeWidth={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Academic Batch</Text>
              <Text style={styles.cardSubtitle}>
                {activeBatch || 'Batch 2023 (FA23)'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.switchBatchBtn}
            onPress={() => navigation?.navigate('BatchSelect')}
            activeOpacity={0.8}
          >
            <RefreshCw size={14} color="#FFFFFF" style={{ marginRight: 6 }} strokeWidth={2.2} />
            <Text style={styles.switchBatchText}>Switch / Change Batch</Text>
          </TouchableOpacity>
        </View>

        {/* Quick CUI Links */}
        <View style={styles.card}>
          <Text style={styles.sectionHeaderTitle}>🏛️ Official CUI Portals</Text>

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => Linking.openURL('https://cuonline.sahiwal.comsats.edu.pk/')}
            activeOpacity={0.7}
          >
            <Globe size={18} color={Colors.primary} style={{ marginRight: 12 }} strokeWidth={2.2} />
            <View style={{ flex: 1 }}>
              <Text style={styles.linkTitle}>CUOnline Student Portal</Text>
              <Text style={styles.linkDesc}>Attendance, Grades, Fee vouchers</Text>
            </View>
            <ExternalLink size={16} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => Linking.openURL('https://sahiwal.comsats.edu.pk/')}
            activeOpacity={0.7}
          >
            <Sparkles size={18} color={Colors.primary} style={{ marginRight: 12 }} strokeWidth={2.2} />
            <View style={{ flex: 1 }}>
              <Text style={styles.linkTitle}>CUI Sahiwal Campus Website</Text>
              <Text style={styles.linkDesc}>Campus news, notices, notifications</Text>
            </View>
            <ExternalLink size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Backend Server Settings */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.avatarBox, { backgroundColor: '#F3F0FA' }]}>
              <Server size={22} color={Colors.primary} strokeWidth={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Backend API Engine</Text>
              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: serverStatus === 'Online' ? '#0D8A52' : '#DC2626' },
                  ]}
                />
                <Text style={styles.statusText}>{serverStatus}</Text>
                {sessionCount !== null && (
                  <Text style={styles.sessionCountTag}>({sessionCount} sessions)</Text>
                )}
              </View>
            </View>
          </View>

          <Text style={styles.inputLabel}>Backend Server URL:</Text>
          <TextInput
            style={styles.input}
            value={backendUrl}
            onChangeText={setBackendUrl}
            placeholder="http://10.0.2.2:8000"
            placeholderTextColor={Colors.textMuted}
            autoCapitalize="none"
          />

          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveUrl} activeOpacity={0.8}>
            <CheckCircle2 size={15} color="#FFFFFF" style={{ marginRight: 6 }} strokeWidth={2.5} />
            <Text style={styles.saveBtnText}>{isSaving ? 'Testing...' : 'Save & Reconnect'}</Text>
          </TouchableOpacity>
        </View>

        {/* Cache Reset */}
        <TouchableOpacity style={styles.clearBtn} onPress={handleClearCache} activeOpacity={0.8}>
          <Trash2 size={15} color="#DC2626" style={{ marginRight: 6 }} strokeWidth={2.2} />
          <Text style={styles.clearBtnText}>Clear Offline Cache</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EFEAF6',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: Colors.primary, // #3E0F8D
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  cardSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryLight,
    marginTop: 2,
  },
  switchBatchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 4,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  switchBatchText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sectionHeaderTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EBF7',
  },
  linkTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  linkDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  sessionCountTag: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FAF8FD',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: Colors.textPrimary,
    fontSize: 13,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
  },
  saveBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 30,
  },
  clearBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#DC2626',
  },
});
