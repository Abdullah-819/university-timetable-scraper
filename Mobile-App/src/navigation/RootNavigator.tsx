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
          borderTopColor: '#EFEAF6',
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
          shadowColor: '#3E0F8D',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.05,
          shadowRadius: 5,
          elevation: 10,
        },
        tabBarActiveTintColor: '#3E0F8D', // Deep Royal Purple
        tabBarInactiveTintColor: '#9B90B0', // Soft purple-gray
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '800',
        },
      }}
    >
      <Tab.Screen
        name="TimetableTab"
        component={TimetableScreen}
        options={{
          tabBarLabel: 'Timetable',
          tabBarIcon: ({ color, focused }) => (
            <Calendar size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />

      <Tab.Screen
        name="FreeSlotsTab"
        component={FreeSlotsScreen}
        options={{
          tabBarLabel: 'FreeSlots',
          tabBarIcon: ({ color, focused }) => (
            <MapPin size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />

      <Tab.Screen
        name="PortalTab"
        component={PortalScreen}
        options={{
          tabBarLabel: 'Portal',
          tabBarIcon: ({ color, focused }) => (
            <User size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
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
