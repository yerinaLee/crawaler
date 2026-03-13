/**
 * LogScreen.js
 * 알림 이력 화면
 */
import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Linking,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {getNotifHistory} from '../services/StorageService';

export default function LogScreen() {
  const [history, setHistory] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, []),
  );

  async function loadHistory() {
    const h = await getNotifHistory();
    setHistory(h);
  }

  function formatTime(isoStr) {
    if (!isoStr) return '';
    return new Date(isoStr).toLocaleString('ko-KR');
  }

  const renderItem = ({item}) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => item.postUrl && Linking.openURL(item.postUrl)}>
      <View style={styles.itemHeader}>
        <Text style={styles.targetBadge}>{item.targetName}</Text>
        <Text style={styles.timeText}>{formatTime(item.time)}</Text>
      </View>
      <Text style={styles.postTitle} numberOfLines={2}>
        {item.postTitle}
      </Text>
      {item.postUrl ? (
        <Text style={styles.postUrl} numberOfLines={1}>
          🔗 {item.postUrl}
        </Text>
      ) : null}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />
      <FlatList
        data={history}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={styles.sectionHeader}>
            알림 이력 ({history.length}건)
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>아직 알림 이력이 없습니다.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#121212'},
  list: {padding: 16, paddingBottom: 32},
  sectionHeader: {
    fontSize: 13,
    color: '#757575',
    marginBottom: 12,
    fontWeight: '600',
  },
  item: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  targetBadge: {
    fontSize: 11,
    color: '#FFF9C4',
    backgroundColor: '#37474F',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  timeText: {fontSize: 11, color: '#616161'},
  postTitle: {fontSize: 14, color: '#E0E0E0', fontWeight: '600', lineHeight: 20},
  postUrl: {fontSize: 11, color: '#90CAF9', marginTop: 4},
  empty: {alignItems: 'center', marginTop: 80},
  emptyText: {fontSize: 15, color: '#616161'},
});
