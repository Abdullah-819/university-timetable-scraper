import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Calendar, MapPin, User } from 'lucide-react-native';
import { Colors } from '../constants/theme';

import { SplashScreen } from '../screens/SplashScreen';
import { BatchSelectScreen } from '../screens/BatchSelectScreen';
import { TimetableScreen } from '../screens/TimetableScreen';
import { FreeSlotsScreen } from '../screens/FreeSlotsScreen';
import { PortalScreen } from '../screens/PortalScreen';
import { DetailScheduleScreen } from '../screens/DetailScheduleScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.04,
          shadowRadius: 4,
          elevation: 8,
        },
        tabBarActiveTintColor: '#003B73',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="TimetableTab"
        component={TimetableScreen}
        options={{
          tabBarLabel: 'Timetable',
          tabBarIcon: ({ color }) => <Calendar size={22} color={color} />,
        }}
      />

      <Tab.Screen
        name="FreeSlotsTab"
        component={FreeSlotsScreen}
        options={{
          tabBarLabel: 'FreeSlots',
          tabBarIcon: ({ color }) => <MapPin size={22} color={color} />,
        }}
      />

      <Tab.Screen
        name="PortalTab"
        component={PortalScreen}
        options={{
          tabBarLabel: 'Portal',
          tabBarIcon: ({ color }) => <User size={22} color={color} />,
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
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="BatchSelect" component={BatchSelectScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="DetailSchedule" component={DetailScheduleScreen} />
    </Stack.Navigator>
  );
};
