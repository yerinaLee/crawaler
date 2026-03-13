/**
 * AddTargetScreen.js
 * 크롤링 대상 추가/수정 화면
 * - 이름, URL, CSS 선택자, 주기(시간) 입력
 * - "테스트" 버튼으로 즉시 크롤링 미리보기
 */
import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Keyboard,
  SafeAreaView,
  StatusBar,
  FlatList,
} from 'react-native';
import {addTarget, updateTarget} from '../services/StorageService';
import {previewTarget} from '../services/CrawlerService';

const INTERVAL_OPTIONS = [
  {label: '1시간', value: 1},
  {label: '3시간', value: 3},
  {label: '6시간', value: 6},
  {label: '12시간(반나절)', value: 12},
  {label: '24시간(하루)', value: 24},
  {label: '48시간(이틀)', value: 48},
];

export default function AddTargetScreen({navigation, route}) {
  const editTarget = route.params?.editTarget ?? null;

  const [name, setName] = useState(editTarget?.name ?? '');
  const [url, setUrl] = useState(editTarget?.url ?? '');
  const [selector, setSelector] = useState(
    editTarget?.selector ?? 'table.board-table.horizon1 tbody tr',
  );
  const [intervalHours, setIntervalHours] = useState(editTarget?.intervalHours ?? 12);
  const [previewing, setPreviewing] = useState(false);
  const [previewPosts, setPreviewPosts] = useState([]);
  const [previewError, setPreviewError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    navigation.setOptions({title: editTarget ? '대상 수정' : '대상 추가'});
  }, [editTarget, navigation]);

  async function handlePreview() {
    Keyboard.dismiss();
    if (!url || !selector) {
      Alert.alert('입력 오류', 'URL과 CSS 선택자를 입력하세요.');
      return;
    }
    setPreviewing(true);
    setPreviewPosts([]);
    setPreviewError('');
    try {
      const posts = await previewTarget(url, selector);
      if (posts.length === 0) {
        setPreviewError('선택자에 해당하는 게시글을 찾지 못했습니다. 선택자를 확인하세요.');
      } else {
        setPreviewPosts(posts);
      }
    } catch (e) {
      setPreviewError(`오류: ${e.message}`);
    } finally {
      setPreviewing(false);
    }
  }

  async function handleSave() {
    if (!name || !url || !selector) {
      Alert.alert('입력 오류', '이름, URL, CSS 선택자를 모두 입력하세요.');
      return;
    }
    setSaving(true);
    try {
      if (editTarget) {
        await updateTarget(editTarget.id, {name, url, selector, intervalHours});
      } else {
        await addTarget({name, url, selector, intervalHours});
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('저장 오류', e.message);
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* 이름 */}
        <Text style={styles.label}>이름</Text>
        <TextInput
          style={styles.input}
          placeholder="예: 방통대 컴퓨터과학과"
          placeholderTextColor="#555"
          value={name}
          onChangeText={setName}
        />

        {/* URL */}
        <Text style={styles.label}>URL</Text>
        <TextInput
          style={styles.input}
          placeholder="https://example.com/board"
          placeholderTextColor="#555"
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          keyboardType="url"
        />

        {/* CSS 선택자 */}
        <Text style={styles.label}>CSS 선택자</Text>
        <TextInput
          style={styles.input}
          placeholder="table.board-table tbody tr"
          placeholderTextColor="#555"
          value={selector}
          onChangeText={setSelector}
          autoCapitalize="none"
        />
        <Text style={styles.hint}>
          찾고 싶은 게시글 행(row)을 CSS 선택자로 지정합니다.{'\n'}
          브라우저 개발자 도구에서 요소를 우클릭 → "요소 검사"로 확인할 수 있어요.
        </Text>

        {/* 크롤링 주기 */}
        <Text style={styles.label}>크롤링 주기</Text>
        <View style={styles.intervalRow}>
          {INTERVAL_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.intervalChip,
                intervalHours === opt.value && styles.intervalChipActive,
              ]}
              onPress={() => setIntervalHours(opt.value)}>
              <Text
                style={[
                  styles.intervalChipText,
                  intervalHours === opt.value && styles.intervalChipTextActive,
                ]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 테스트 버튼 */}
        <TouchableOpacity
          style={styles.btnTest}
          onPress={handlePreview}
          disabled={previewing}>
          {previewing ? (
            <ActivityIndicator color="#90CAF9" size="small" />
          ) : (
            <Text style={styles.btnTestText}>🔍 테스트 크롤링</Text>
          )}
        </TouchableOpacity>

        {/* 미리보기 결과 */}
        {previewError ? (
          <Text style={styles.previewError}>{previewError}</Text>
        ) : null}
        {previewPosts.length > 0 && (
          <View style={styles.previewContainer}>
            <Text style={styles.previewTitle}>
              미리보기 ({previewPosts.length}개 발견)
            </Text>
            {previewPosts.slice(0, 10).map((post, idx) => (
              <View key={idx} style={styles.previewItem}>
                <Text style={styles.previewItemNum}>{idx + 1}</Text>
                <Text style={styles.previewItemText} numberOfLines={2}>
                  {post.title}
                </Text>
              </View>
            ))}
            {previewPosts.length > 10 && (
              <Text style={styles.previewMore}>+ {previewPosts.length - 10}개 더...</Text>
            )}
          </View>
        )}

        {/* 저장 버튼 */}
        <TouchableOpacity
          style={styles.btnSave}
          onPress={handleSave}
          disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.btnSaveText}>{editTarget ? '수정 저장' : '추가'}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#121212'},
  scroll: {padding: 20, paddingBottom: 40},
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#90CAF9',
    marginBottom: 6,
    marginTop: 18,
  },
  input: {
    backgroundColor: '#1E1E1E',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 10,
    color: '#E0E0E0',
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  hint: {fontSize: 11, color: '#616161', marginTop: 4, lineHeight: 16},
  intervalRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4},
  intervalChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#1E1E1E',
    borderWidth: 1,
    borderColor: '#333',
  },
  intervalChipActive: {backgroundColor: '#1565C0', borderColor: '#1565C0'},
  intervalChipText: {fontSize: 13, color: '#BDBDBD'},
  intervalChipTextActive: {color: '#fff', fontWeight: '700'},
  btnTest: {
    marginTop: 24,
    backgroundColor: '#1E2A3A',
    borderWidth: 1,
    borderColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnTestText: {color: '#90CAF9', fontSize: 14, fontWeight: '600'},
  previewError: {
    marginTop: 12,
    color: '#EF9A9A',
    fontSize: 13,
    backgroundColor: '#3E1F1F',
    padding: 10,
    borderRadius: 8,
  },
  previewContainer: {
    marginTop: 12,
    backgroundColor: '#1A2A1A',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#2E7D32',
  },
  previewTitle: {
    color: '#A5D6A7',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  previewItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  previewItemNum: {
    color: '#4CAF50',
    fontSize: 12,
    width: 22,
    fontWeight: '700',
  },
  previewItemText: {fontSize: 13, color: '#C8E6C9', flex: 1, lineHeight: 18},
  previewMore: {color: '#757575', fontSize: 12, textAlign: 'right', marginTop: 4},
  btnSave: {
    marginTop: 32,
    backgroundColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    elevation: 4,
  },
  btnSaveText: {color: '#fff', fontSize: 15, fontWeight: '700'},
});
