/**
 * BackgroundFetchService.js
 * react-native-background-fetch 를 이용한 주기적 크롤링
 *
 * 동작 방식:
 *  - BackgroundFetch는 최소 15분 간격으로 OS가 앱을 깨움
 *  - 각 대상(target)의 intervalHours 와 lastCheckedAt 을 비교하여,
 *    설정된 주기가 지난 경우에만 크롤링 수행 (per-target 간격 관리)
 */
import BackgroundFetch from 'react-native-background-fetch';
import {getTargets} from './StorageService';
import {scanTarget} from './CrawlerService';
import {sendNewPostNotification} from './NotificationService';
import {addNotifHistory} from './StorageService';

/** 백그라운드 작업 메인 로직 */
async function backgroundFetchTask() {
  const targets = await getTargets();

  for (const target of targets) {
    // 비활성화된 대상 스킵
    if (!target.enabled) continue;

    // 마지막 체크 시각 기준 주기 확인
    if (target.lastCheckedAt) {
      const elapsedMs = Date.now() - new Date(target.lastCheckedAt).getTime();
      const intervalMs = (target.intervalHours ?? 12) * 60 * 60 * 1000;
      if (elapsedMs < intervalMs) continue; // 아직 주기가 안 됨
    }

    // 새 글 스캔
    const newPosts = await scanTarget(target);

    for (const post of newPosts) {
      // 알림 전송
      await sendNewPostNotification(target.name, post.title, post.url);
      // 이력 저장
      await addNotifHistory({
        targetId: target.id,
        targetName: target.name,
        postTitle: post.title,
        postUrl: post.url,
      });
    }
  }
}

/**
 * BackgroundFetch 초기화 – App.js 에서 앱 시작 시 1회 호출
 */
export function initBackgroundFetch() {
  BackgroundFetch.configure(
    {
      minimumFetchInterval: 15, // OS 최소 단위: 15분 (실제 per-target 주기는 내부에서 관리)
      stopOnTerminate: false,   // 앱 종료 후에도 계속
      startOnBoot: true,        // 재부팅 후 자동 시작
      enableHeadless: true,     // 앱이 완전히 꺼진 상태에서도 실행
      forceAlarmManager: false, // Doze 모드에서 더 정확한 타이밍을 원하면 true
    },
    async taskId => {
      console.log('[BackgroundFetch] Task fired:', taskId);
      try {
        await backgroundFetchTask();
      } catch (e) {
        console.error('[BackgroundFetch] Error:', e);
      }
      BackgroundFetch.finish(taskId); // 반드시 finish 호출
    },
    taskId => {
      // OS 타임아웃
      console.warn('[BackgroundFetch] Timeout:', taskId);
      BackgroundFetch.finish(taskId);
    },
  );
}

/**
 * 앱이 Headless(완전 종료) 상태일 때 실행되는 태스크
 * index.js 에 등록 필요
 */
export async function headlessTask(event) {
  const taskId = event.taskId;
  console.log('[BackgroundFetch][Headless] Task fired:', taskId);
  try {
    await backgroundFetchTask();
  } catch (e) {
    console.error('[BackgroundFetch][Headless] Error:', e);
  }
  BackgroundFetch.finish(taskId);
}

/** 수동으로 즉시 크롤링 실행 (홈 화면 "지금 확인" 버튼) */
export async function runManualScan() {
  await backgroundFetchTask();
}
