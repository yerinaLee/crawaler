/**
 * AppNavigator.js
 * Stack Navigator – 전체 화면 라우팅
 */
import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import AddTargetScreen from '../screens/AddTargetScreen';
import LogScreen from '../screens/LogScreen';

const Stack = createStackNavigator();

const screenOptions = {
  headerStyle: {backgroundColor: '#1E1E1E', elevation: 0, shadowOpacity: 0},
  headerTintColor: '#E0E0E0',
  headerTitleStyle: {fontWeight: '700', fontSize: 17},
  headerBackTitleVisible: false,
  cardStyle: {backgroundColor: '#121212'},
};

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="AddTarget"
          component={AddTargetScreen}
          options={{title: '대상 추가'}}
        />
        <Stack.Screen
          name="Log"
          component={LogScreen}
          options={{title: '알림 이력'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
