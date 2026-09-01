import React from 'react';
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

import { TodayScreen } from '../screens/TodayScreen';
import { MyScheduleScreen } from '../screens/MyScheduleScreen';
import { ExploreScreen } from '../screens/ExploreScreen';
import { FreeRoomsScreen } from '../screens/FreeRoomsScreen';
import { TeachersScreen } from '../screens/TeachersScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export const RootNavigator: React.FC = () => {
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
          tabBarIcon: ({ color, size }) => <CalendarIcon size={20} color={color} />,
        }}
      />

      <Tab.Screen
        name="MySchedule"
        component={MyScheduleScreen}
        options={{
          tabBarLabel: 'My Courses',
          tabBarIcon: ({ color, size }) => <BookOpen size={20} color={color} />,
        }}
      />

      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarLabel: 'Explore',
          tabBarIcon: ({ color, size }) => <Compass size={20} color={color} />,
        }}
      />

      <Tab.Screen
        name="FreeRooms"
        component={FreeRoomsScreen}
        options={{
          tabBarLabel: 'Free Rooms',
          tabBarIcon: ({ color, size }) => <DoorOpen size={20} color={color} />,
        }}
      />

      <Tab.Screen
        name="Teachers"
        component={TeachersScreen}
        options={{
          tabBarLabel: 'Faculty',
          tabBarIcon: ({ color, size }) => <Users size={20} color={color} />,
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings size={20} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};
