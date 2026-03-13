/**
 * NotificationService.js
 * @notifee/react-native 를 이용한 알림 전송
 */
import notifee, {AndroidImportance} from '@notifee/react-native';

const CHANNEL_ID = 'crawl_alarm_channel';

/** 앱 시작 시 알림 채널 초기화 (Android 8+ 필수) */
export async function initNotificationChannel() {
  await notifee.createChannel({
    id: CHANNEL_ID,
    name: '크롤링 알림',
    importance: AndroidImportance.HIGH,
    vibration: true,
    sound: 'default',
  });
}

/**
 * 새 게시글 알림 전송
 * @param {string} targetName   크롤링 대상 이름
 * @param {string} postTitle    게시글 제목
 * @param {string} postUrl      게시글 URL
 */
export async function sendNewPostNotification(targetName, postTitle, postUrl) {
  await notifee.displayNotification({
    title: `📢 새 글: ${targetName}`,
    body: postTitle,
    data: {url: postUrl},
    android: {
      channelId: CHANNEL_ID,
      smallIcon: 'ic_notification', // android/app/src/main/res 에 ic_notification.png 필요
      importance: AndroidImportance.HIGH,
      pressAction: {id: 'default'},
    },
  });
}

/**
 * 권한 요청 (Android 13+)
 */
export async function requestNotificationPermission() {
  const settings = await notifee.requestPermission();
  return settings;
}
