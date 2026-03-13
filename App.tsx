/**
 * App.js (App.tsx 대체)
 * 앱 진입점 – 알림 채널 초기화, 기본 대상 설정, 백그라운드 fetch 초기화
 */
import React, {useEffect} from 'react';
import {initNotificationChannel, requestNotificationPermission} from './src/services/NotificationService';
import {initDefaultTargets} from './src/services/StorageService';
import {initBackgroundFetch} from './src/services/BackgroundFetchService';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  useEffect(() => {
    async function bootstrap() {
      // 알림 권한 요청 (Android 13+)
      await requestNotificationPermission();
      // 알림 채널 생성
      await initNotificationChannel();
      // 기본 크롤링 대상 등록 (최초 1회)
      await initDefaultTargets();
      // 백그라운드 주기 작업 초기화
      initBackgroundFetch();
    }
    bootstrap();
  }, []);

  return <AppNavigator />;
}
