import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  Calendar as CalendarIcon,
  BookOpen,
  Compass,
  DoorOpen,
  Users,
  Settings,
} from 'lucide-react-native';
import { Colors } from '../constants/theme';

import { SplashScreen } from '../screens/SplashScreen';
import { BatchSelectScreen } from '../screens/BatchSelectScreen';
import { TodayScreen } from '../screens/TodayScreen';
import { MyScheduleScreen } from '../screens/MyScheduleScreen';
import { ExploreScreen } from '../screens/ExploreScreen';
import { FreeRoomsScreen } from '../screens/FreeRoomsScreen';
import { TeachersScreen } from '../screens/TeachersScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0E1422',
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="Today"
        component={TodayScreen}
        options={{
          tabBarLabel: 'Today',
          tabBarIcon: ({ color }) => <CalendarIcon size={20} color={color} />,
        }}
      />

      <Tab.Screen
        name="MySchedule"
        component={MyScheduleScreen}
        options={{
          tabBarLabel: 'My Courses',
          tabBarIcon: ({ color }) => <BookOpen size={20} color={color} />,
        }}
      />

      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarLabel: 'Explore',
          tabBarIcon: ({ color }) => <Compass size={20} color={color} />,
        }}
      />

      <Tab.Screen
        name="FreeRooms"
        component={FreeRoomsScreen}
        options={{
          tabBarLabel: 'Free Rooms',
          tabBarIcon: ({ color }) => <DoorOpen size={20} color={color} />,
        }}
      />

      <Tab.Screen
        name="Teachers"
        component={TeachersScreen}
        options={{
          tabBarLabel: 'Faculty',
          tabBarIcon: ({ color }) => <Users size={20} color={color} />,
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color }) => <Settings size={20} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};

export const RootNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'fade',
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="BatchSelect" component={BatchSelectScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
    </Stack.Navigator>
  );
};
