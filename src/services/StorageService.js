/**
 * StorageService.js
 * AsyncStorage 래퍼 – 크롤링 대상 목록 + 마지막 스캔 결과 + 알림 이력 관리
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  TARGETS: 'crawl_targets',
  LAST_IDS: 'last_seen_ids',    // {targetId: [postId, ...]}
  NOTIF_HISTORY: 'notif_history', // [{id, targetId, targetName, postTitle, postUrl, time}]
};

// ──────────────────────────────────────────
// 크롤링 대상 CRUD
// ──────────────────────────────────────────

/** 전체 대상 목록 로드 */
export async function getTargets() {
  const raw = await AsyncStorage.getItem(KEYS.TARGETS);
  return raw ? JSON.parse(raw) : [];
}

/** 전체 대상 목록 저장 */
export async function saveTargets(targets) {
  await AsyncStorage.setItem(KEYS.TARGETS, JSON.stringify(targets));
}

/** 대상 추가 (UUID-like id 자동 생성) */
export async function addTarget(target) {
  const targets = await getTargets();
  const newTarget = {
    id: String(Date.now()),
    name: target.name,
    url: target.url,
    selector: target.selector,
    // intervalHours: 주기 (시간 단위), 기본 12시간
    intervalHours: target.intervalHours ?? 12,
    enabled: target.enabled ?? true,
    lastCheckedAt: null, // 마지막 크롤링 시각 (ISO string)
  };
  targets.push(newTarget);
  await saveTargets(targets);
  return newTarget;
}

/** 대상 수정 */
export async function updateTarget(targetId, changes) {
  const targets = await getTargets();
  const idx = targets.findIndex(t => t.id === targetId);
  if (idx === -1) return;
  targets[idx] = {...targets[idx], ...changes};
  await saveTargets(targets);
}

/** 대상 삭제 */
export async function deleteTarget(targetId) {
  const targets = await getTargets();
  const filtered = targets.filter(t => t.id !== targetId);
  await saveTargets(filtered);
  // 관련 마지막 ID 데이터도 삭제
  const lastIds = await getLastIds();
  delete lastIds[targetId];
  await saveLastIds(lastIds);
}

// ──────────────────────────────────────────
// 마지막 스캔 결과 (새 글 감지용)
// ──────────────────────────────────────────

export async function getLastIds() {
  const raw = await AsyncStorage.getItem(KEYS.LAST_IDS);
  return raw ? JSON.parse(raw) : {};
}

export async function saveLastIds(lastIds) {
  await AsyncStorage.setItem(KEYS.LAST_IDS, JSON.stringify(lastIds));
}

/** 특정 대상의 마지막 게시글 ID 목록 업데이트 */
export async function updateLastIds(targetId, ids) {
  const lastIds = await getLastIds();
  lastIds[targetId] = ids;
  await saveLastIds(lastIds);
}

// ──────────────────────────────────────────
// 알림 이력
// ──────────────────────────────────────────

export async function getNotifHistory() {
  const raw = await AsyncStorage.getItem(KEYS.NOTIF_HISTORY);
  return raw ? JSON.parse(raw) : [];
}

/** 알림 이력에 항목 추가 (최대 200개 유지) */
export async function addNotifHistory(entry) {
  const history = await getNotifHistory();
  history.unshift({...entry, id: String(Date.now()), time: new Date().toISOString()});
  if (history.length > 200) history.length = 200;
  await AsyncStorage.setItem(KEYS.NOTIF_HISTORY, JSON.stringify(history));
}

/** 앱 첫 실행 시 기본 대상 초기화 */
export async function initDefaultTargets() {
  const existing = await getTargets();
  if (existing.length === 0) {
    await addTarget({
      name: '방통대 컴퓨터과학과',
      url: 'https://cs.knou.ac.kr/cs1/4812/subview.do',
      selector: 'table.board-table.horizon1 tbody tr',
      intervalHours: 12,
      enabled: true,
    });
  }
}
