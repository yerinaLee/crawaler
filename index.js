/**
 * @format
 * 앱 진입점 – Headless 백그라운드 태스크 등록 포함
 */
import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import BackgroundFetch from 'react-native-background-fetch';
import {headlessTask} from './src/services/BackgroundFetchService';

// 앱이 완전히 꺼진 상태에서 백그라운드 작업 실행 (Android Headless)
BackgroundFetch.registerHeadlessTask(headlessTask);

AppRegistry.registerComponent(appName, () => App);

