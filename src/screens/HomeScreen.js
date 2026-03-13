/**
 * HomeScreen.js
 * 메인 화면: 크롤링 대상 목록 + on/off 토글 + 삭제 + 수동 스캔
 */
import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Switch,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {getTargets, updateTarget, deleteTarget} from '../services/StorageService';
import {runManualScan} from '../services/BackgroundFetchService';

export default function HomeScreen({navigation}) {
  const [targets, setTargets] = useState([]);
  const [scanning, setScanning] = useState(false);

  // 화면이 포커스될 때마다 목록 새로고침
  useFocusEffect(
    useCallback(() => {
      loadTargets();
    }, []),
  );

  async function loadTargets() {
    const list = await getTargets();
    setTargets(list);
  }

  async function toggleEnabled(target) {
    await updateTarget(target.id, {enabled: !target.enabled});
    loadTargets();
  }

  async function handleDelete(target) {
    Alert.alert(
      '삭제 확인',
      `"${target.name}" 크롤링 대상을 삭제할까요?`,
      [
        {text: '취소', style: 'cancel'},
        {
          text: '삭제',
          style: 'destructive',
          onPress: async () => {
            await deleteTarget(target.id);
            loadTargets();
          },
        },
      ],
    );
  }

  async function handleManualScan() {
    setScanning(true);
    try {
      await runManualScan();
      Alert.alert('완료', '모든 활성 대상을 지금 확인했습니다.');
    } catch (e) {
      Alert.alert('오류', e.message);
    } finally {
      setScanning(false);
    }
  }

  function formatInterval(hours) {
    if (hours < 1) return `${Math.round(hours * 60)}분`;
    if (hours === 24) return '매일';
    if (hours === 12) return '반나절(12h)';
    return `${hours}시간`;
  }

  function formatLastChecked(isoStr) {
    if (!isoStr) return '아직 확인 안 됨';
    const d = new Date(isoStr);
    return d.toLocaleString('ko-KR');
  }

  const renderItem = ({item}) => (
    <View style={[styles.card, !item.enabled && styles.cardDisabled]}>
      <View style={styles.cardHeader}>
        <Text style={styles.targetName} numberOfLines={1}>
          {item.name}
        </Text>
        <Switch
          value={item.enabled}
          onValueChange={() => toggleEnabled(item)}
          trackColor={{false: '#555', true: '#4CAF50'}}
          thumbColor={item.enabled ? '#fff' : '#aaa'}
        />
      </View>
      <Text style={styles.targetUrl} numberOfLines={1}>
        🔗 {item.url}
      </Text>
      <Text style={styles.targetSelector} numberOfLines={1}>
        📌 {item.selector}
      </Text>
      <View style={styles.cardFooter}>
        <View style={styles.metaRow}>
          <Text style={styles.metaBadge}>⏱ {formatInterval(item.intervalHours)}</Text>
          <Text style={styles.metaTime}>
            마지막: {formatLastChecked(item.lastCheckedAt)}
          </Text>
        </View>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.btnEdit}
            onPress={() => navigation.navigate('AddTarget', {editTarget: item})}>
            <Text style={styles.btnEditText}>수정</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.btnDelete}
            onPress={() => handleDelete(item)}>
            <Text style={styles.btnDeleteText}>삭제</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🕸 CrawlAlarm</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => navigation.navigate('Log')}>
            <Text style={styles.headerBtnText}>이력</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerBtn, styles.headerBtnPrimary]}
            disabled={scanning}
            onPress={handleManualScan}>
            {scanning ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.headerBtnText}>지금 확인</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* 목록 */}
      <FlatList
        data={targets}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>등록된 크롤링 대상이 없습니다.</Text>
            <Text style={styles.emptySubText}>아래 + 버튼을 눌러 추가하세요.</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTarget', {editTarget: null})}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#121212'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#1E1E1E',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerTitle: {fontSize: 20, fontWeight: '700', color: '#E0E0E0'},
  headerActions: {flexDirection: 'row', gap: 8},
  headerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#2A2A2A',
  },
  headerBtnPrimary: {backgroundColor: '#1565C0'},
  headerBtnText: {color: '#E0E0E0', fontSize: 13, fontWeight: '600'},
  list: {padding: 16, paddingBottom: 80},
  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
    elevation: 2,
  },
  cardDisabled: {opacity: 0.5},
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  targetName: {fontSize: 16, fontWeight: '700', color: '#E0E0E0', flex: 1, marginRight: 8},
  targetUrl: {fontSize: 12, color: '#90CAF9', marginBottom: 4},
  targetSelector: {fontSize: 12, color: '#A5D6A7', marginBottom: 10},
  cardFooter: {},
  metaRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 10},
  metaBadge: {
    fontSize: 11,
    color: '#FFF9C4',
    backgroundColor: '#37474F',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 8,
  },
  metaTime: {fontSize: 11, color: '#757575'},
  actionRow: {flexDirection: 'row', gap: 8, justifyContent: 'flex-end'},
  btnEdit: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#263238',
    borderWidth: 1,
    borderColor: '#455A64',
  },
  btnEditText: {color: '#90CAF9', fontSize: 13, fontWeight: '600'},
  btnDelete: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#3E1F1F',
    borderWidth: 1,
    borderColor: '#C62828',
  },
  btnDeleteText: {color: '#EF9A9A', fontSize: 13, fontWeight: '600'},
  empty: {alignItems: 'center', marginTop: 80},
  emptyText: {fontSize: 16, color: '#757575', fontWeight: '600'},
  emptySubText: {fontSize: 13, color: '#616161', marginTop: 4},
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1565C0',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  fabText: {fontSize: 28, color: '#fff', lineHeight: 32},
});
