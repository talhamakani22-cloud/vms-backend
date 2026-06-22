import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet } from 'react-native';
import DashboardScreen from './Dashboard';
import FormsScreen from './Forms';

import SettingsScreen from './Settings';

const Tab = createBottomTabNavigator();
const FormsStack = createNativeStackNavigator();

function FormsStackScreen(props: any) {
  return (
    <FormsStack.Navigator screenOptions={{ headerShown: false }}>
      <FormsStack.Screen name="FormsMain">
        {navProps => <FormsScreen {...navProps} />}
      </FormsStack.Screen>
    </FormsStack.Navigator>
  );
}

export default function MainTabs({ onLogout }: { onLogout: () => void }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#6c63ff',
        tabBarInactiveTintColor: '#b3b3d1',
        tabBarIcon: ({ color, size }) => {
          let iconName = 'ellipse';
          if (route.name === 'Dashboard') iconName = 'grid';
          else if (route.name === 'Forms') iconName = 'document-text';
          else if (route.name === 'Settings') iconName = 'settings';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard">
        {props => <DashboardScreen {...props} onLogout={onLogout} />}
      </Tab.Screen>
      <Tab.Screen name="Forms">
        {props => <FormsStackScreen {...props} />}
      </Tab.Screen>
      {/* Removed 'New Visitor' tab as main tab */}
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: 'rgba(40, 38, 72, 0.98)',
    borderTopWidth: 0.5,
    borderTopColor: '#23214a',
    height: 60,
    paddingBottom: 6,
    paddingTop: 6,
  },
});
