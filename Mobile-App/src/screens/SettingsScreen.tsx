import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Server, Trash2, CheckCircle2, Globe, Sparkles, ExternalLink, Shield, GraduationCap, RefreshCw } from 'lucide-react-native';
import { StorageService, DEFAULT_BACKEND_URL } from '../storage';
import { ApiService } from '../api/client';
import { Header } from '../components/Header';
import { Colors } from '../constants/theme';


export const SettingsScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const [backendUrl, setBackendUrl] = useState<string>('');
  const [activeBatch, setActiveBatch] = useState<string | null>(null);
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
    } catch (e: any) {
      setServerStatus('Offline / Error');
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

  const setPresetUrl = (preset: string) => {
    setBackendUrl(preset);
  };

  const handleClearCache = async () => {
    Alert.alert(
      'Clear Cache',
      'This will reset your enrolled courses and stored offline timetable data.',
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
      <Header title="Settings & Network" subtitle="Configure Backend Connection & Storage" />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Academic Batch Profile Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <GraduationCap size={18} color={Colors.primary} />
            <Text style={styles.cardTitle}>Current Academic Batch</Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Enrolled Batch:</Text>
            <View style={styles.statusBadge}>
              <Text style={[styles.statusText, { color: Colors.primary }]}>
                {activeBatch || 'Not Selected'}
              </Text>
            </View>
          </View>

          <Text style={styles.cardDescription}>
            All schedule feeds, teachers, and exams are automatically filtered for this batch.
          </Text>

          <TouchableOpacity
            style={styles.saveBtn}
            onPress={() => navigation?.navigate('BatchSelect')}
            activeOpacity={0.8}
          >
            <RefreshCw size={14} color="#0B0F19" style={{ marginRight: 6 }} />
            <Text style={styles.saveBtnText}>Switch / Change Batch</Text>
          </TouchableOpacity>
        </View>

        {/* Backend Connection Status Card */}

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Server size={18} color={Colors.primary} />
            <Text style={styles.cardTitle}>Backend Server Connection</Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Server Status:</Text>
            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: serverStatus === 'Online' ? Colors.success : Colors.error },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: serverStatus === 'Online' ? Colors.success : Colors.error },
                ]}
              >
                {serverStatus}
              </Text>
            </View>
          </View>

          {sessionCount !== null && (
            <Text style={styles.metaText}>
              ✓ Successfully loaded {sessionCount} timetable classes & labs.
            </Text>
          )}

          {/* Backend URL Input */}
          <Text style={styles.inputLabel}>FastAPI Backend Base URL:</Text>
          <TextInput
            style={styles.input}
            value={backendUrl}
            onChangeText={setBackendUrl}
            placeholder="http://10.0.2.2:8000"
            placeholderTextColor={Colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Quick Presets */}
          <Text style={styles.presetLabel}>Quick Presets:</Text>
          <View style={styles.presetsRow}>
            <TouchableOpacity
              style={styles.presetBtn}
              onPress={() => setPresetUrl('http://10.0.2.2:8000')}
            >
              <Text style={styles.presetBtnText}>Android Emulator (10.0.2.2)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.presetBtn}
              onPress={() => setPresetUrl('http://localhost:8000')}
            >
              <Text style={styles.presetBtnText}>Localhost (8000)</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveUrl} activeOpacity={0.8}>
            <CheckCircle2 size={15} color="#0B0F19" style={{ marginRight: 6 }} />
            <Text style={styles.saveBtnText}>{isSaving ? 'Testing...' : 'Save & Test Connection'}</Text>
          </TouchableOpacity>
        </View>

        {/* Offline Cache & Data Management */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Trash2 size={18} color={Colors.warning} />
            <Text style={styles.cardTitle}>Data & Offline Cache</Text>
          </View>

          <Text style={styles.cardDescription}>
            Timetable data is automatically cached on your device for instant offline access. You can clear local storage anytime.
          </Text>

          <TouchableOpacity style={styles.clearBtn} onPress={handleClearCache} activeOpacity={0.8}>
            <Trash2 size={14} color={Colors.error} style={{ marginRight: 6 }} />
            <Text style={styles.clearBtnText}>Clear Local Cache & Reset</Text>
          </TouchableOpacity>
        </View>

        {/* About App Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Sparkles size={18} color={Colors.primary} />
            <Text style={styles.cardTitle}>UniTime Mobile v1.0.0</Text>
          </View>

          <Text style={styles.cardDescription}>
            University Timetable & Schedule Manager powered by Python FastAPI & React Native.
          </Text>

          <View style={styles.footerLinks}>
            <Text style={styles.footerCopy}>Built for Students & Faculty • 100% Free</Text>
          </View>
        </View>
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
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  cardDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 14,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  metaText: {
    fontSize: 11,
    color: Colors.success,
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.surfaceLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: Colors.textPrimary,
    fontSize: 13,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
  },
  presetLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 6,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  presetBtn: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  presetBtnText: {
    fontSize: 10,
    color: Colors.primary,
    fontWeight: '600',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 11,
    borderRadius: 8,
  },
  saveBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0B0F19',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.error,
  },
  footerLinks: {
    marginTop: 4,
  },
  footerCopy: {
    fontSize: 11,
    color: Colors.textMuted,
  },
});
